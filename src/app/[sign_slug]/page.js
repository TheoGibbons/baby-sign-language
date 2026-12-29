import React from 'react';
import SignsProvider from "../components/SignsProvider";
import Body from "./Body";

export default async function Home({params}) {
  const {sign_slug: signSlug} = await params;

  return <SignsProvider component={
    <Body signSlug={signSlug}/>
  }/>;
}
