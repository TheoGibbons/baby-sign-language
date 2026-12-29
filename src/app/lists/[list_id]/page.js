import React from 'react';
import SignsProvider from "../../components/SignsProvider";
import Body from "./Body";

export default async function Home({params}) {
  const {list_id: listId} = await params;

  return <SignsProvider component={
    <Body listId={listId}/>
  }/>;
}
