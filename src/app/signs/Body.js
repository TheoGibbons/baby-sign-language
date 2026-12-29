"use client";

import SignGrid from "@/app/components/SignGrid";
import LogoLink from "@/app/components/LogoLink";
import ProfileMenu from "@/app/components/ProfileMenu";

function Body({signs}) {
  return (
    <div className="shell pb-16 pt-4 sm:pt-6">
      {/* Equal outer columns keep the title centred on the page */}
      <div className="mb-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:mb-6">
        <div className="justify-self-start">
          <LogoLink/>
        </div>
        <h1 className="page-title">All signs</h1>
        <div className="justify-self-end">
          <ProfileMenu/>
        </div>
      </div>

      <SignGrid showSigns={signs}/>
    </div>
  );
}

export default Body;
