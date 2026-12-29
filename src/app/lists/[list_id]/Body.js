"use client";

import {useEffect, useState} from "react";
import Link from "next/link";
import LogoLink from "@/app/components/LogoLink";
import {FiEdit2, FiTrash2} from "react-icons/fi";
import {useRouter} from "next/navigation";
import SignGrid from "@/app/components/SignGrid";
import ProfileMenu from "@/app/components/ProfileMenu";

function Body({listId, signs}) {

  const [list, setList] = useState(null);
  const router = useRouter();

  useEffect(() => {

    fetch(`/api/lists/${listId}`, {
      method: 'GET'
    })
      .then(r => r.json())
      .then(r => {
        if (r.success) {
          setList(r.list);
        } else {
          alert('Failed to get list' + (r.errors ? "\n" + r.errors?.join("\n") : ''));
          router.push('/');
        }
      })
      .catch(() => alert("Website inaccessible. Failed to get list."))

  }, [listId, router]);

  const renameList = () => {

    // request new name for list
    const newName = prompt('Enter new name for list', list.name);

    // The prompt was cancelled
    if (newName === null) {
      return;
    }

    fetch(`/api/lists/${encodeURIComponent(listId)}`, {
      method: 'PATCH',
      body: JSON.stringify({name: newName}),
      headers: {
        'Content-Type': 'application/json'
      },
    })
      .then(r => r.json())
      .then(r => {

        if (r.success) {
          setList(r.list);
        } else {
          alert('List rename failed');
        }

      })
      .catch(() => alert("Website inaccessible. Failed to rename list."))

  }

  const deleteList = () => {

    if (confirm(`Are you sure you want to delete your "${list.name}" list?`)) {

      fetch(`/api/lists/${list.id}`, {
        method: 'DELETE'
      })
        .then(r => r.json())
        .then(r => {
          if (r.success) {
            // Replace, so the back button doesn't return to the deleted list
            router.replace('/signs');
          } else {
            alert('Failed to delete list');
          }
        })
        .catch(() => alert("Website inaccessible. Failed to delete list."))
    }

  }

  // Convert the list.signs which is an array of id's to an array of sign objects
  let showSigns = list?.signs.map(signId => signs.find(sign => sign.id === signId));

  return (
    <div className="shell pb-16 pt-4 sm:pt-6">
      {list ? (
        <div>
          <div className="flex items-center gap-4">
            <LogoLink/>
            <Link href="/signs" className="text-link">All signs</Link>
            <div className="ml-auto">
              <ProfileMenu changedList={list}/>
            </div>
          </div>

          <div className="mb-5 mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
            <h1 className="page-title min-w-0">{list.name}</h1>
            <div className="flex gap-2">
              <button onClick={renameList} className="btn btn-quiet">
                <FiEdit2 size={18}/>
                Rename list
              </button>
              <button onClick={deleteList} className="btn btn-quiet btn-danger">
                <FiTrash2 size={18}/>
                Delete list
              </button>
            </div>
          </div>

          <SignGrid showSigns={showSigns}/>

        </div>
      ) : (
        <p className="py-6 text-xl text-muted" role="status">Loading...</p>
      )}
    </div>
  );

}

export default Body;
