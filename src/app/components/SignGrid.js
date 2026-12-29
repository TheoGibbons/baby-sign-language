"use client";

import {useEffect, useState} from "react";
import SignView from "./SignView";
import {FiFilm, FiGrid, FiImage, FiList, FiUser, FiYoutube} from "react-icons/fi";
import views, {
  FULL_FULL_WIDTH,
  FULL_GRID,
  FULL_NO_IMAGE,
  FULL_NO_TEXT,
  FULL_YOUTUBE,
  HALF_YOUTUBE,
  viewLabels,
} from "@/app/components/views";

function SignGrid({showSigns}) {

  const [filter, setFilter] = useState(null);
  const [view, setView] = useState(() => {
    const savedView = localStorage.getItem('listView');
    return views.includes(savedView) ? savedView : FULL_GRID;
  });

  useEffect(() => {

    localStorage.setItem('listView', view);

  }, [view]);

  const cycleView = (direction = 1) => {
    setView((prevView) => views[(views.indexOf(prevView) + direction + views.length) % views.length]);
  }

  // Filter the listSigns based on the filter
  if (filter) {
    showSigns = showSigns.filter(sign => sign.name.toLowerCase().includes(filter.toLowerCase()));
  }

  // Order the listSigns based on the sign name
  showSigns = showSigns.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));

  return (
    <div>
      <div className="mb-6 flex gap-3">
        <input type="text"
               className="field"
               placeholder="Filter"
               aria-label="Filter signs by name"
               onChange={e => setFilter(e.target.value)}
        />
        <button className="btn"
                aria-label={`Change view, currently ${viewLabels[view]}`}
                title="Click for the next view, right-click for the previous one"
                onClick={e => {
                  e.preventDefault();
                  cycleView(1);
                }}
                onContextMenu={e => {
                  e.preventDefault();
                  cycleView(-1);
                }}
        >
          {view === FULL_FULL_WIDTH && <FiImage size={20}/>}
          {view === FULL_GRID && <FiGrid size={20}/>}
          {view === FULL_NO_IMAGE && <FiList size={20}/>}
          {view === FULL_NO_TEXT && <FiUser size={20}/>}
          {view === FULL_YOUTUBE && <FiYoutube size={20}/>}
          {view === HALF_YOUTUBE && <FiFilm size={20}/>}
          <span className="hidden sm:inline">{viewLabels[view]}</span>
        </button>
      </div>

      <div
        className={
          [FULL_GRID].indexOf(view) !== -1
            ? "grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-8"
            :
            [HALF_YOUTUBE].indexOf(view) !== -1
              ? "grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-6"
              : [FULL_NO_IMAGE].indexOf(view) !== -1
                ? "space-y-2"
                : "space-y-4 lg:space-y-6"
        }
      >
        {showSigns.length > 30 && [FULL_YOUTUBE, HALF_YOUTUBE].indexOf(view) !== -1 ?
          <div className="col-span-full py-10 text-xl text-muted">Too many signs to view Youtube&apos;s</div> : (
            showSigns.length ? (
              showSigns.map(sign => <SignView key={sign.id} sign={sign} view={view}/>)
            ) : (
              <div className="col-span-full py-10 text-xl text-muted">No signs in this list.</div>
            )
          )
        }
      </div>
    </div>
  );

}

export default SignGrid;
