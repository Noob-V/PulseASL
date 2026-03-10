import re
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from youtube_transcript_api import YouTubeTranscriptApi, NoTranscriptFound, TranscriptsDisabled, VideoUnavailable

youtube_bp = Blueprint('youtube', __name__)


def _extract_video_id(url: str) -> str | None:
    """Extract the YouTube video ID from various URL formats."""
    patterns = [
        r'(?:v=|/v/|youtu\.be/|/embed/|/shorts/)([A-Za-z0-9_-]{11})',
    ]
    for pattern in patterns:
        match = re.search(pattern, url)
        if match:
            return match.group(1)
    return None


def _clean_text(text: str) -> str:
    """Normalize transcript text – strip HTML tags, collapse whitespace."""
    text = re.sub(r'<[^>]+>', '', text)          
    text = re.sub(r'\[.*?\]', '', text)          
    text = re.sub(r'\s+', ' ', text).strip()
    return text


@youtube_bp.route('/transcript', methods=['POST'])
@jwt_required()
def get_transcript():
    data = request.get_json(silent=True) or {}
    url = (data.get('url') or '').strip()

    if not url:
        return jsonify(error='No URL provided'), 400

    video_id = _extract_video_id(url)
    if not video_id:
        return jsonify(error='Could not extract a valid YouTube video ID from the URL'), 400

    try:
        ytt = YouTubeTranscriptApi()
        transcript_list = ytt.list(video_id)
        try:
            transcript = transcript_list.find_transcript(['en'])
        except NoTranscriptFound:
            transcript = transcript_list.find_generated_transcript(['en'])

        fetched = transcript.fetch()

        timed_words = []
        segments = []
        for entry in fetched:
            raw  = entry.text  if hasattr(entry, 'text')     else entry.get('text', '')
            s    = entry.start if hasattr(entry, 'start')    else entry.get('start', 0)
            d    = entry.duration if hasattr(entry, 'duration') else entry.get('duration', 1)
            text = _clean_text(raw)
            segments.append(text)
            if not text:
                continue
            ws = [w for w in text.split() if w]
            if not ws:
                continue
            per = max(d / len(ws), 0.05)
            for j, w in enumerate(ws):
                timed_words.append({
                    'word':  w,
                    'start': round(s + j * per, 3),
                    'end':   round(s + (j + 1) * per, 3),
                })

        # Close timing gaps: extend each word's end to reach the next word's
        # start so the frontend never hits a gap during playback.
        for k in range(len(timed_words) - 1):
            gap = timed_words[k + 1]['start'] - timed_words[k]['end']
            if 0 < gap < 2.0:            # only bridge short natural gaps
                timed_words[k]['end'] = timed_words[k + 1]['start']

        full_text = ' '.join(s for s in segments if s)
        full_text = re.sub(r'\s+', ' ', full_text).strip()
        words = [tw['word'] for tw in timed_words]

        return jsonify(
            video_id=video_id,
            transcript=full_text,
            words=words,
            timed_words=timed_words,
            segment_count=len(segments),
        ), 200

    except TranscriptsDisabled:
        return jsonify(error='Transcripts are disabled for this video'), 422
    except VideoUnavailable:
        return jsonify(error='Video is unavailable or does not exist'), 422
    except NoTranscriptFound:
        return jsonify(error='No English transcript found for this video'), 422
    except Exception as e:
        return jsonify(error=f'Failed to fetch transcript: {str(e)}'), 500
