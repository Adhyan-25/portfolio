import { memo } from 'react';
import { featuredPreviewProjects as featured } from '../../../data/projects.js';
import { NotebookInk, useNotebookInk } from '../NotebookInk.jsx';
import { PixelHeadingText } from '../../sections/PixelTitle.jsx';
import HaloStitch from '../notebookEmbroidery/HaloStitch.jsx';
import KnightStitch from '../notebookEmbroidery/KnightStitch.jsx';
import MarketStitch from '../notebookEmbroidery/MarketStitch.jsx';
import GuideStitch from '../notebookEmbroidery/GuideStitch.jsx';

// Only motifs configured on the current featured projects appear on the cover.
const notebookStitches = { halo: HaloStitch, knight: KnightStitch, market: MarketStitch, guide: GuideStitch };
const notebookMotifs = [...new Set(featured.map(({ notebookMotif }) => notebookMotif))]
  .filter((motif) => Object.hasOwn(notebookStitches, motif));

export function NotebookEmbroidery({ mobile = false }) {
  if (!notebookMotifs.length) return null;
  return (
    <div aria-hidden="true" className={mobile ? 'mobile-notebook__embroidery' : 'work-story__notebook-embroidery'}>
      {notebookMotifs.map((motif) => {
        const Stitch = notebookStitches[motif];
        return mobile
          ? <span key={motif} className="mobile-notebook__stitch" data-motif={motif}><Stitch /></span>
          : <span key={motif} className={'work-story__notebook-stitch work-story__notebook-stitch--' + motif}><Stitch /></span>;
      })}
    </div>
  );
}

// A project selection changes the action links, not the printed cover or sheets.
export const NotebookArtwork = memo(function NotebookArtwork() {
  const ink = useNotebookInk();
  return (
    <div ref={ink} className="work-story__notebook" aria-hidden="true">
      <div className="work-story__notebook-cover">
        <div className="work-story__notebook-cover-front">
          <NotebookEmbroidery />
          <PixelHeadingText text="Highlighted Projects" className="work-story__notebook-cover-title" />
          <NotebookInk />
        </div>
        <div className="work-story__notebook-cover-back">
          <NotebookInk />
        </div>
      </div>
      {featured.map((item, index) => (
        <div key={item.slug} className="work-story__notebook-page"
          data-project={item.slug} data-page={index === 0 ? 'base' : 'hidden'}>
          <div className="work-story__notebook-front">
            <PixelHeadingText text="Highlights" className="work-story__notebook-kicker" />
            <h3 className="work-story__notebook-title"><PixelHeadingText text={item.title} /></h3>
            <NotebookInk />
          </div>
          <div className="work-story__notebook-back">
            <NotebookInk />
          </div>
        </div>
      ))}
    </div>
  );
});
