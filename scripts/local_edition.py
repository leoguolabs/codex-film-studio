"""Mount a reviewed local screening room without exposing its working directory."""
from html import escape
import json
import math
import re
from traditional_chinese import with_traditional_copy


class LocalEdition:
    def __init__(self, root, catalog):
        self.root = root.resolve(strict=True)
        manifest = self.root / 'edition.json'
        if manifest.is_symlink():
            raise ValueError('The edition manifest must be a regular file')
        data = json.loads(manifest.read_text(encoding='utf-8'))
        if data['version'] != 1:
            raise ValueError('Unsupported edition manifest version')
        self.files = set(data['files'])
        for name in self.files:
            if not re.fullmatch(r'(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)+', name):
                raise ValueError(f'Invalid edition path: {name}')
        if not self.resolve('index.html'):
            raise ValueError('Missing edition index.html')
        self.reel = bool(self.resolve('sequence.html'))
        registered = {entry['id']: entry for entry in catalog['styles']}
        self.features = {}
        films = {}
        ids = set()
        for row in data['films']:
            style, key = row['style'], row['id']
            if style not in registered or not re.fullmatch(r'[a-zA-Z0-9_-]+', key) or key in ids:
                raise ValueError(f'Unknown style or invalid film ID: {style}/{key}')
            if style in films:
                raise ValueError(f'Only one film can be screened for {style}')
            shows = registered[style].get('showcases')
            if shows and shows[0].get('film') and shows[0]['film'] != row.get('key'):
                raise ValueError(f'Film does not match the registered selection for {style}')
            ids.add(key)
            if not self.resolve(row['video']) or not self.resolve(row['poster']):
                raise ValueError(f'Missing video or poster for {key}')
            for field in ('cover', 'captions', 'credits'):
                if row.get(field) and not self.resolve(row[field]):
                    raise ValueError(f'Missing {field} for {key}')
            if any(not self.resolve(name) for name in row.get('passages', [])):
                raise ValueError(f'Missing scrolling preview for {key}')
            if 'seconds' in row and (not math.isfinite(row['seconds']) or row['seconds'] <= 0):
                raise ValueError(f'Invalid duration for {key}')
            if 'moment' in row and not 0 <= row['moment'] < row['seconds']:
                raise ValueError(f'Invalid time for {key}')
            if 'highlight' in row and not row['moment'] <= row['highlight'] < row['seconds']:
                raise ValueError(f'Invalid highlight for {key}')
            self.features[style] = row
            # Do not expose the file list, production notes or local paths.
            film = {'id': key, 'poster': row['poster'], 'cover': row.get('cover', row['poster']),
                    'title': row['title']}
            if 'seconds' in row:
                film['seconds'] = row['seconds']
            for lang in ('zh', 'zh-Hant', 'ja', 'hi'):
                field = 'title_' + lang
                if row.get(field):
                    film[field] = row[field]
            films.setdefault(style, []).append(film)
        try:
            films = with_traditional_copy(films)
        except ModuleNotFoundError:
            pass
        self.summary = {'styles': films, 'reel': self.reel}
        if sequence := data.get('sequence'):
            self.summary['sequence'] = self.read_sequence(sequence)

    def read_sequence(self, sequence):
        """Bind each timeline clip to the exact frame at its chapter boundary."""
        video = sequence['video']
        fps = sequence['fps']
        frames = sequence['frames']
        cuts = sequence['cuts']
        if not self.resolve(video) or not video.endswith('.mp4'):
            raise ValueError('Missing sound reel')
        if not isinstance(fps, int) or fps <= 0 or not isinstance(frames, int) or frames <= 0:
            raise ValueError('Invalid reel clock')
        if not cuts or {cut['id'] for cut in cuts} != set(self.features) or len(cuts) != len(self.features):
            raise ValueError('Expected exactly one reel chapter for every selected style')
        starts = [cut['frame'] for cut in cuts]
        if (not all(isinstance(start, int) for start in starts) or starts[0] != 0
                or starts != sorted(set(starts)) or starts[-1] >= frames):
            raise ValueError('Reel chapters must start at frame zero and increase within the video')
        return {'video': '/_edition/' + video, 'fps': fps, 'frames': frames,
                'cuts': [{'id': cut['id'], 'frame': cut['frame']} for cut in cuts]}

    def feature_document(self, style, document):
        """Bind the selected master before the browser requests a poster or track."""
        if style not in self.features:
            return document
        row = self.features[style]
        match = re.search(r'<studio-screening\s+', document)
        if not match:
            return document
        start, separator, tail = document[:match.start()], match[0], document[match.end():]
        component, closing, end = tail.partition('</studio-screening>')
        film_key = escape(row.get('key', ''), quote=True)
        if not closing or f'data-film="{film_key}"' not in component.split('>', 1)[0]:
            raise ValueError(f'Unexpected screening for {style}')
        if 'seconds' in row:
            component = re.sub(r'data-seconds="[^"]*"', f'data-seconds="{row["seconds"]}"', component, count=1)
        room = f'data-room="/_edition/index.html#{row["id"]}" '
        if row.get('credits'):
            component = re.sub(r'\s+data-credits="[^"]*"', '', component, count=1)
            room += f'data-credits="/_edition/{row["credits"]}#{row["id"]}" '
        if row.get('passages'):
            sheets = ' '.join('/_edition/' + name for name in row['passages'])
            room += f'data-passages="{sheets}" '
        if 'moment' in row:
            room += f'data-moment="{row["moment"]}" '
        if 'highlight' in row:
            room += f'data-highlight="{row["highlight"]}" '
        component, count = re.subn(r'<video\b([^>]*)>.*?</video>', lambda match: self.video(row, match[1]),
                                   component, flags=re.S)
        if count != 1:
            raise ValueError(f'Expected a single screening for {style}')
        return start + separator + room + component + closing + end

    @staticmethod
    def video(row, attributes):
        attributes = re.sub(r'\s+(?:src|poster)="[^"]*"', '', attributes)
        cover = row.get('cover') or row['poster']
        track = ''
        if row.get('captions'):
            track = (f'<track kind="captions" srclang="en" label="English" '
                     f'src="/_edition/{row["captions"]}">')
        return (f'<video{attributes} src="/_edition/{row["video"]}" '
                f'poster="/_edition/{cover}">{track}</video>')

    def resolve(self, name):
        if name not in self.files:
            return None
        # Recheck the complete path when serving. A directory or file may
        # have been replaced by a symlink since the catalog was opened.
        path = self.root / name
        try:
            if path.resolve(strict=True) == path and path.is_file():
                return path
        except (OSError, RuntimeError):
            pass
        return None
