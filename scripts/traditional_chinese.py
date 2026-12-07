"""Derive Traditional Chinese copy from the maintained Simplified Chinese text."""

from functools import lru_cache
import re

LANGUAGE = 'zh-Hant'
DIRECTORY = 'zh-hant/'


@lru_cache(maxsize=1)
def converter():
    from opencc import OpenCC

    return OpenCC('s2twp')


@lru_cache(maxsize=16384)
def traditional(text):
    if not re.search(r'[\u3400-\u9fff]', text):
        return text
    return converter().convert(text)


def traditional_copy(value):
    if isinstance(value, dict):
        return {key: traditional_copy(item) for key, item in value.items()}
    if isinstance(value, list):
        return [traditional_copy(item) for item in value]
    if isinstance(value, tuple):
        return tuple(traditional_copy(item) for item in value)
    return traditional(value) if isinstance(value, str) else value


def with_traditional_copy(value):
    """Extend records containing zh dictionaries or *_zh display fields."""
    if isinstance(value, list):
        return [with_traditional_copy(item) for item in value]
    if not isinstance(value, dict):
        return value
    result = {key: with_traditional_copy(item) for key, item in value.items()}
    for key, item in value.items():
        if key == 'zh':
            result.setdefault(LANGUAGE, traditional_copy(item))
        elif key.endswith('_zh'):
            # A localized preview field names a file, which is shared as-is.
            result.setdefault(key[:-2] + LANGUAGE, item if key == 'preview_zh' else traditional_copy(item))
    return result
