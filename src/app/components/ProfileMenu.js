"use client";

import {useContext, useEffect, useRef, useState} from "react";
import Link from "next/link";
import {AuthProviderContext} from "@/app/components/AuthProvider";
import {FiLogOut, FiPlus, FiUser} from "react-icons/fi";

export default function ProfileMenu({onListCreated, changedList}) {
  const {user, setUser} = useContext(AuthProviderContext);
  const [open, setOpen] = useState(false);
  const [lists, setLists] = useState([]);
  const [listsLoading, setListsLoading] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const menuRef = useRef(null);
  const openedByHover = useRef(false);

  const refreshLists = () => {
    setListsLoading(true);

    fetch("/api/lists", {method: "GET"})
      .then(r => r.json())
      .then(r => {
        if (r?.success) {
          setLists(r.lists);
        } else if (r?.userLoggedOut || (r?.errors && r.errors.includes("User not found"))) {
          localStorage.removeItem("user");
          window.location.reload();
        } else {
          alert("Failed to get lists");
        }
      })
      .catch(() => alert("Website inaccessible. Failed to get lists."))
      .finally(() => setListsLoading(false));
  };

  useEffect(() => {
    if (user) {
      refreshLists();
    }
  }, [user]);

  // A list created or renamed elsewhere on the page, since this menu fetched its own
  useEffect(() => {
    if (changedList) {
      setLists((previousLists) => previousLists.some(list => list.id === changedList.id)
        ? previousLists.map(list => list.id === changedList.id ? changedList : list)
        : [...previousLists, changedList]);
    }
  }, [changedList]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Only a mouse can hover. A tap also fires these events, and would open the
  // menu just before its own click closed it again.
  const openOnHover = (event) => {
    if (event.pointerType === "mouse" && !open) {
      openedByHover.current = true;
      setOpen(true);
    }
  };

  // The click that follows a hover keeps the menu open; the next one closes it
  const toggleOpen = () => {
    setOpen(openedByHover.current || !open);
    openedByHover.current = false;
  };

  const attemptToLogUserIn = (event) => {
    event.preventDefault();
    setLoggingIn(true);

    const username = event.target.querySelector("input").value;

    fetch("/api/login", {
      method: "POST",
      body: JSON.stringify({username}),
      headers: {"Content-Type": "application/json"},
    })
      .then(r => r.json())
      .then(r => {
        if (r?.success) {
          localStorage.setItem("user", JSON.stringify(r.user));
          setUser(r.user);
        } else {
          alert("Login failed");
        }
      })
      .catch(() => alert("Website inaccessible. Login failed."))
      .finally(() => setLoggingIn(false));
  };

  const logout = (event) => {
    event.preventDefault();
    fetch("/api/logout", {method: "POST"})
      .finally(() => {
        localStorage.removeItem("user");
        setUser(null);
        setOpen(false);
      });
  };

  const promptToCreateList = () => {
    const listName = prompt("Enter a name for the new list");

    if (!listName) {
      return;
    }

    setListsLoading(true);
    fetch("/api/lists/new", {
      method: "POST",
      body: JSON.stringify({listName}),
      headers: {"Content-Type": "application/json"},
    })
      .then(r => r.json())
      .then(r => {
        if (r?.success) {
          setLists((previousLists) => [...previousLists, r.list]);
          onListCreated?.(r.list);
        } else {
          alert("List creation failed");
        }
      })
      .catch(() => alert("Website inaccessible. Failed to create list."))
      .finally(() => setListsLoading(false));
  };

  return (
    <div className="relative shrink-0" ref={menuRef}>
      <button
        type="button"
        className="btn btn-quiet btn-icon"
        onPointerEnter={openOnHover}
        onClick={toggleOpen}
        aria-label="Profile"
        aria-expanded={open}
      >
        <FiUser size={20}/>
      </button>
      {open && (
        user ? (
          <div className="menu right-0">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-xl font-bold">Lists</span>
              <span className="min-w-0 truncate text-muted">{user.username}</span>
            </div>
            <div className="mt-2">
              {listsLoading ? (
                <div className="menu-row text-muted" role="status">
                  Loading lists...
                </div>
              ) : lists.length ? (
                lists.map((list) => (
                  <Link
                    key={list.id}
                    href={`/lists/${encodeURIComponent(list.id)}`}
                    className="menu-row leading-tight underline-offset-4 hover:underline"
                    onClick={() => setOpen(false)}
                  >
                    {list.name}
                  </Link>
                ))
              ) : (
                <div className="menu-row text-muted">No lists yet</div>
              )}
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" onClick={promptToCreateList} className="btn grow">
                <FiPlus size={20}/>
                Create new list
              </button>
              <form onSubmit={logout} className="flex grow">
                <button className="btn btn-quiet grow">
                  <FiLogOut size={18}/>
                  Log out
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="menu right-0">
            <form onSubmit={attemptToLogUserIn} className="space-y-3">
              <label htmlFor="profile-username" className="block text-xl font-bold">
                Log in
              </label>
              <input
                type="text"
                id="profile-username"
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
  );
}
