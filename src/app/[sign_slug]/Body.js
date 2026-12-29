"use client";

import {useContext, useEffect, useRef, useState} from "react";
import Image from 'next/image'
import {AuthProviderContext} from "@/app/components/AuthProvider";
import Link from "next/link";
import LogoLink from "@/app/components/LogoLink";
import {FiLogOut, FiMinus, FiPlus, FiSearch} from "react-icons/fi";
import {YouTubeEmbed} from "@/components/YouTubeEmbed";
import {useRouter} from "next/navigation";
import SignView from "@/app/components/SignView";
import {searchForSign} from "@/utils/searchForSign";
import ProfileMenu from "@/app/components/ProfileMenu";
import {longestWordLength, signToneClass} from "@/utils/signTone";

const listContainsSign = (list, sign) => !!list.signs.find(s => s === sign.id);

function refreshLists(setLists, setListsLoading) {
  setListsLoading(true);

  fetch(`/api/lists`, {
    method: 'GET'
  })
    .then(r => r.json())
    .then(r => {

      if (r?.success) {
        setLists(r.lists);
      } else if (r?.userLoggedOut || (r?.errors && r.errors.includes('User not found'))) {
        localStorage.removeItem('user');
        window.location.reload();
      } else {
        alert('Failed to get lists');
      }

    })
    .catch(() => alert("Website inaccessible. Failed to get lists."))
    .finally(() => setListsLoading(false));
}

export default function Body({signs, signSlug, synonyms}) {
  const [sign, setSign] = useState(null);
  const [signNotFound, setSignNotFound] = useState(false);
  const [lists, setLists] = useState([]);
  const [listsLoading, setListsLoading] = useState(false);
  const [addedList, setAddedList] = useState(null);
  const [loggingIn, setLoggingIn] = useState(false);
  const lastSignSlug = useRef();
  const router = useRouter();

  // On page load set the sign to the one in the url slug. Or a random sign
  useEffect(() => {
    if (signs) {
      if (signSlug) {
        const foundSign = signs.find((sign) => sign.slug === signSlug);
        if (lastSignSlug.current !== signSlug) {
          lastSignSlug.current = signSlug;
          setSign(foundSign || null);
          setSignNotFound(!foundSign);
        }
      } else {
        lastSignSlug.current = undefined;
        if (!sign) {
          setSignNotFound(false);
          const randomSign = signs[Math.floor(Math.random() * signs.length)];
          setSign(randomSign);
        }
      }
    }
  }, [sign, signs, signSlug]);

  useEffect(() => {
    if (sign) {
      // router.replace(`/${sign.slug}`, undefined, {shallow: true});
      history.replaceState({}, null, `/${sign.slug}`);
    }
  }, [sign, router]);

  const searchOnChange = (event) => {
    const mySign = searchForSign(event.target.value, signs, synonyms);
    if (mySign && mySign.id !== sign?.id) {
      setSign(mySign);
      setSignNotFound(false);
    }
  };

  let {user, setUser} = useContext(AuthProviderContext);

  const attemptToLogUserIn = (event) => {
    event.preventDefault();
    setLoggingIn(true);

    const username = event.target.querySelector('input').value;

    fetch('/api/login', {
      method: 'POST',
      body: JSON.stringify({username}),
      headers: {
        'Content-Type': 'application/json'
      },
    })
      .then(r => r.json())
      .then(r => {
        if (r?.success) {
          const user = r.user;
          localStorage.setItem('user', JSON.stringify(user));
          setUser(user);
        } else {
          alert('Login failed');
        }
      })
      .catch(() => alert("Website inaccessible. Login failed."))
      .finally(() => setLoggingIn(false));
  }

  const logout = (event = null) => {
    event?.preventDefault();
    fetch('/api/logout', {
      method: 'POST'
    })
      .finally(() => {
        localStorage.removeItem('user');
        setUser(null);
        setMenuOpen(false);
      });
  }

  const createList = (listName, onSuccess) => {
    setListsLoading(true);
    fetch('/api/lists/new', {
      method: 'POST',
      body: JSON.stringify({listName}),
      headers: {
        'Content-Type': 'application/json'
      },
    })
      .then(r => r.json())
      .then(r => {

        setListsLoading(false);

        if (r?.success) {
          setLists((prevItems) => [...prevItems, r.list]);
          setAddedList(r.list);
          onSuccess?.();
        } else {
          alert('List creation failed');
        }

      })
      .catch(() => {
        setListsLoading(false);
        alert("Website inaccessible. Failed to create list.")
      })
  }

  const createNewList = (event) => {
    event.preventDefault();
    createList(event.target.querySelector('input').value, () => event.target.reset());
  }

  const promptToCreateList = () => {
    const listName = prompt('Enter a name for the new list');

    if (listName) {
      createList(listName);
    }
  }

  useEffect(() => {
    if (user) {
      refreshLists(setLists, setListsLoading);
    }
  }, [user]);

  const toggleSignInList = (listId, signId, addOrRemove) => {

    // Update the list locally
    setLists((prevItems) => prevItems.map(list => {
      if (list.id === listId) {

        if (addOrRemove) {
          list.signs.push(signId);
        } else {
          list.signs = list.signs.filter(sign => sign !== signId);
        }

      }
      return list;
    }));

    // Update the list on the server
    fetch(`/api/lists/${listId}/signs/${signId}`, {
      method: addOrRemove ? 'POST' : 'DELETE'
    })
      .then(r => r.json())
      .then(r => {
        if (!r.success) {
          refreshLists(setLists, setListsLoading)
          alert('Failed to update list.');
        }
      })
      .catch(() => alert("Website inaccessible. Failed to update list."))

  }

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const handleClickOutside = (event) => {
    if (menuRef.current && !menuRef.current.contains(event.target)) {
      setMenuOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const shownSign = signNotFound ? null : sign;

  return (
    <div className="pb-16">
      {/* The colour field: search, name and picture, running to the screen edges */}
      <div className={`on-tone tone-shift ${shownSign ? signToneClass(shownSign) : 'tone-none'}`}>
        <div className="shell pt-4 sm:pt-6">
          {signs && (
            <>
              <div className="flex items-center gap-3">

                <LogoLink href="/signs" label="All signs"/>

                <label htmlFor="search" className="sr-only">
                  Search:
                </label>
                <div className="relative min-w-0 grow">
                  <input
                    list="signs-datalist"
                    id="search"
                    onChange={searchOnChange}
                    className="field pr-14"
                    placeholder="Search signs..."
                  />
                  <button
                    className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-full"
                    aria-label="Search"
                  >
                    <FiSearch size={20}/>
                  </button>
                </div>
                <ProfileMenu
                  changedList={addedList}
                  onListCreated={(list) => setLists((previousLists) => [...previousLists, list])}
                />

              </div>

              <datalist id="signs-datalist">
                {signs.map((thisSign) => (
                  <option value={thisSign.name} key={thisSign.id}/>
                ))}
              </datalist>
            </>
          )}

          {signNotFound ? (
            <h1 className="page-title py-16">Sign not found</h1>
          ) : (
            sign && (
              <div className="grid gap-x-12 pt-8 lg:grid-cols-[5fr_7fr] lg:pt-10">

                <div className="relative z-10 min-w-0 self-center lg:pb-12">
                  <div className="sign-title-box">
                    <h1 className="sign-title" style={{'--longest': longestWordLength(sign.name)}}>{sign.name}</h1>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3 sm:gap-x-5">
                    <div className="relative" ref={menuRef}>
                      <button className="btn px-4 sm:px-5"
                              onClick={() => setMenuOpen(!menuOpen)}
                              aria-expanded={menuOpen}
                      >
                        <FiPlus size={20}/>
                        Add to list
                      </button>
                      {menuOpen && (
                        user ? (
                          <div className="menu left-0">
                            <div className="leading-snug">
                              Add <strong>{sign?.name}</strong> to one of your lists.
                            </div>
                            <div className="mt-2">
                              {listsLoading ? (
                                <div className="menu-row text-muted" role="status">
                                  Loading lists...
                                </div>
                              ) : (
                                lists.map((list) => (
                                  <div key={list.id} className="menu-row">

                                    <Link href={`/lists/${encodeURIComponent(list.id)}`}
                                          className="min-w-0 break-words leading-tight underline-offset-4 hover:underline">
                                      {list.name}
                                    </Link>

                                    {listContainsSign(list, sign) ? (
                                      <button
                                        onClick={() => toggleSignInList(list.id, sign.id, false)}
                                        className="btn btn-quiet btn-icon"
                                        title={`Remove "${sign.name}" from "${list.name}"`}
                                      >
                                        <FiMinus size={20}/>
                                      </button>
                                    ) : (
                                      <button
                                        onClick={() => toggleSignInList(list.id, sign.id, true)}
                                        className="btn btn-icon"
                                        title={`Add "${sign.name}" to "${list.name}"`}
                                      >
                                        <FiPlus size={20}/>
                                      </button>
                                    )}

                                  </div>
                                ))
                              )}
                            </div>

                            <form onSubmit={createNewList} className="mt-4 flex gap-2">
                              <input
                                placeholder="New list"
                                aria-label="New list name"
                                id="new-list"
                                required
                                className="field"
                              />
                              <button type="submit" className="btn">
                                Create
                              </button>
                            </form>

                            <form onSubmit={logout} className="mt-3">
                              <button className="btn btn-quiet w-full">
                                <FiLogOut size={18}/>
                                Log out
                              </button>
                            </form>
                          </div>
                        ) : (
                          <div className="menu left-0">
                            <form onSubmit={attemptToLogUserIn} className="space-y-3">
                              <label htmlFor="username" className="block text-xl font-bold">
                                Log in
                              </label>
                              <input
                                type="text"
                                id="username"
                                placeholder="Username"
                                required
                                disabled={loggingIn}
                                className="field"
                              />
                              {loggingIn ? (
                                <div className="flex min-h-11 items-center justify-center text-muted" role="status">Logging in...</div>
                              ) : (
                                <input type="submit" value="Log in" className="btn w-full"/>
                              )}
                            </form>
                          </div>
                        )
                      )}
                    </div>

                    <a href={sign.url} className="text-link text-base sm:text-[1.0625rem]" target="_blank">
                      babysignlanguage.com
                    </a>
                  </div>
                </div>

                <div className="mt-6 flex min-h-48 items-end justify-center overflow-hidden lg:mt-0">
                  {sign?.imageFile?.local_path ? (
                    <Image
                      key={sign.id}
                      src={sign.imageFile.local_path}
                      alt={sign?.name}
                      width={700}
                      height={420}
                      priority={true}
                      className="figure w-full max-w-[44rem]"
                    />
                  ) : (
                    <div className="self-center">No image available</div>
                  )}
                </div>

              </div>
            )
          )}
        </div>
      </div>

      {shownSign && (
        <div className="shell">
          <div className="grid gap-x-12 gap-y-8 pt-8 lg:grid-cols-[5fr_7fr] lg:pt-12">
            <div className="max-w-[60ch] space-y-4 text-lg lg:text-xl lg:leading-relaxed">
              {sign.description?.split('\n').map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            </div>
            <div>
              <YouTubeEmbed url={sign?.youtube_url} title={`YouTube ${sign?.name}`}/>
            </div>
          </div>

          {sign?.related && (
            <div className="mt-14">
              <h2 className="mb-5 text-3xl">Related signs</h2>
              <div className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4 lg:grid-cols-6">
                {sign
                  .related
                  .map(relatedSignId => signs.find(sign => sign.id === relatedSignId))
                  .map(relatedSign => (
                    <SignView sign={relatedSign} key={relatedSign.id}/>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );


}
