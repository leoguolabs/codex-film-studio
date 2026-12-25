"""Mount a reviewed local screening room without exposing its working directory."""
import json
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
        registered = {entry['id'] for entry in catalog['styles']}
        films = {}
        ids = set()
        for row in data['films']:
            style, key = row['style'], row['id']
            if style not in registered or not re.fullmatch(r'[a-zA-Z0-9_-]+', key) or key in ids:
                raise ValueError(f'Unknown style or invalid film ID: {style}/{key}')
            ids.add(key)
            if not self.resolve(row['video']) or not self.resolve(row['poster']):
                raise ValueError(f'Missing video or poster for {key}')
            # Do not expose the file list, production notes or local paths.
            film = {'id': key, 'poster': row['poster'], 'title': row['title']}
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
