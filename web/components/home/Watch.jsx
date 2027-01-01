'use client';
import { useState } from 'react';
import { VIDEOS } from '@/lib/content';

const idOf = (link) => link.match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/)?.[1];

function Triangle() {
  return (
    <span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3.500v17a1 1 0 0 0 1.500.9l14-8.500a1 1 0 0 0 0-1.800l-14-8.500A1 1 0 0 0 5 3.500Z" /></svg>
    </span>
  );
}

/** The picture turns into the player when tapped. A video with no link yet keeps its place. */
function Film({ video, index }) {
  const [playing, setPlaying] = useState(false);
  const id = idOf(video.link);
  if (!id) return <div className="film soon" style={{ '--c': ['#c4126f', '#0b6b80', '#b8420c'][index % 3] }}><Triangle /></div>;
  if (playing) {
    return (
      <div className="film on">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} title={video.title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    );
  }
  const play = (e) => {
    if (e.metaKey || e.ctrlKey) return; // let it open in a new tab
    e.preventDefault();
    setPlaying(true);
  };
  return (
    <div className="film">
      <a href={`https://youtu.be/${id}`} aria-label={`Play the video: ${video.title}`} onClick={play}>
        <img src={`https://i.ytimg.com/vi/${id}/${index ? 'hqdefault' : 'maxresdefault'}.jpg`} alt="" loading="lazy" />
        <Triangle />
      </a>
    </div>
  );
}

export default function Watch() {
  const [first, ...rest] = VIDEOS;
  return (
    <section className="watch" id="watch">
      <div><h2>Unscripted with Gurudev</h2><p>{first.title}</p></div>
      <Film video={first} index={0} />
      <ul className="reel">
        {rest.map((video, i) => <li key={i}><Film video={video} index={i + 1} /><p>{video.title}</p></li>)}
      </ul>
    </section>
  );
}
