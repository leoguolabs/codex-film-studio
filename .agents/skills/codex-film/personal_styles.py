"""Register explicitly trusted local style kits without copying their contents."""

import json
import os
from pathlib import Path
import re
import sys
import tempfile
from urllib.parse import parse_qs, unquote, urlsplit


def registry():
    override = os.environ.get("CODEX_FILM_STYLES_DIR")
    if override:
        return Path(override).expanduser().resolve()
    config = Path(os.environ.get("XDG_CONFIG_HOME") or Path.home() / ".config")
    return config / "codex-film-studio" / "styles"


def read_kit(path):
    try:
        manifest = json.loads((path / "style.json").read_text(encoding="utf-8"))
        values = {key: manifest[key] for key in ("id", "name", "version")}
        if any(not isinstance(value, str) or not value.strip() for value in values.values()):
            raise ValueError("id, name and version must be nonempty strings")
        if not re.fullmatch(r"[a-z][a-z0-9-]{0,63}", values["id"]):
            raise ValueError("id must use lowercase letters, digits and hyphens")
        for relative in ("SKILL.md", "scripts/new_project.py"):
            file = (path / relative).resolve()
            if not file.is_relative_to(path) or not file.is_file():
                raise ValueError(f"Missing local kit file: {relative}")
    except (OSError, TypeError, KeyError, ValueError) as error:
        raise ValueError(f"Invalid personal style kit at {path}: {error}") from error
    return {**values, "scope": "personal", "kit": str(path)}


def names(style):
    localized = [value for key, value in style.items() if key.startswith("name_")]
    return {name.strip().casefold() for name in
            [style["id"], style["name"], *localized, *style.get("aliases", [])]
            if name.strip()}


def registered():
    for file in sorted(registry().glob("*.json")):
        try:
            record = json.loads(file.read_text(encoding="utf-8"))
            if record["id"] != file.stem or record["scope"] != "personal":
                raise ValueError("registry filename or scope does not match")
            if not Path(record["kit"]).is_absolute():
                raise ValueError("kit path must be absolute")
            names(record)
        except (OSError, KeyError, TypeError, AttributeError, ValueError) as error:
            print(f"Skipping invalid personal style registration {file}: {error}", file=sys.stderr)
            continue
        yield record


def register(path, aliases, builtins, package):
    import fcntl

    path = path.expanduser().resolve()
    if path.is_relative_to(package):
        raise ValueError("Keep personal style kits outside the plugin and its library.")
    record = read_kit(path)
    record["aliases"] = list(dict.fromkeys(alias.strip() for alias in aliases if alias.strip()))
    directory = registry()
    directory.mkdir(parents=True, exist_ok=True)
    target = directory / f"{record['id']}.json"
    with (directory / ".register.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        for existing in [*builtins, *registered()]:
            if existing == record:
                return record
            if names(record) & names(existing):
                raise ValueError(f"Style name or alias conflicts with {existing['id']}. "
                                 "Choose a unique name or unregister the old personal entry first.")
        with tempfile.TemporaryDirectory(dir=directory) as temp:
            pending = Path(temp) / target.name
            pending.write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            try:
                os.link(pending, target)
            except FileExistsError as error:
                raise ValueError(f"Style {record['id']} is already registered.") from error
    return record


def catalog_style(link):
    """Read the style ID from a Studio link without fetching or executing it."""
    url = urlsplit(link)
    path = unquote(url.path)
    if url.hostname == "codexfilmstudio.top":
        path = path.removeprefix("/")
    elif url.hostname == "leoguolabs.github.io" and path.startswith("/codex-film-studio/"):
        path = path.removeprefix("/codex-film-studio/")
    elif url.hostname == "github.com":
        match = re.fullmatch(r"/leoguolabs/codex-film-studio/(?:blob|tree)/[^/]+/(styles/.*)", path)
        if not match:
            return None
        path = match[1]
    else:
        return None
    match = re.match(r"styles/([^/]+)(?:/|$)", path)
    if match:
        return match[1]
    selected = parse_qs(url.query).get("style", [])
    return selected[0] if len(selected) == 1 else None


def resolve(name, builtins):
    key = name.strip().casefold()
    if key.startswith(("https://", "http://")):
        style_id = catalog_style(key)
        matches = [style for style in builtins if style["id"] == style_id]
    else:
        matches = [style for style in [*registered(), *builtins] if key in names(style)]
    if not matches:
        raise ValueError(f"Unknown style: {name}. Use list to see available styles.")
    if len(matches) > 1:
        raise ValueError(f"Ambiguous style {name}: " + ", ".join(style["id"] for style in matches))
    style = matches[0]
    if style["scope"] == "personal":
        kit = Path(style["kit"])
        current = read_kit(kit)
        if any(current[key] != style[key] for key in ("id", "name", "version")):
            raise ValueError(f"Personal kit {style['id']} has changed. "
                             "Review the kit, then unregister and register its current version.")
        return {**style, "skill": str(kit / "SKILL.md")}
    return style


def unregister(style_id):
    if not re.fullmatch(r"[a-z][a-z0-9-]{0,63}", style_id):
        raise ValueError("Use the registered personal style ID.")
    try:
        (registry() / f"{style_id}.json").unlink()
    except FileNotFoundError as error:
        raise ValueError(f"Personal style {style_id} is not registered.") from error
