import React, { useState } from 'react';
import { parseVideo } from '../../lib/video';

// O vídeo do YouTube só é carregado quando o aluno pede para assistir
const Recording = ({ link, title, label = 'Assistir à gravação' }) => {
  const [open, setOpen] = useState(false);
  const video = parseVideo(link);
  if (!video) return null;
  if (video.type === 'drive') {
    return <a className="sp-link sp-watch" href={video.link} target="_blank" rel="noopener noreferrer">{label}</a>;
  }
  return (
    <div className="sp-recording">
      <button type="button" className="link-button sp-watch" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Fechar gravação' : label}</button>
      {open && (
        <iframe src={video.embed} title={`Gravação: ${title}`} allow="fullscreen; encrypted-media; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      )}
    </div>
  );
};

export default Recording;
