import Body from "./Body";

export default async function InstantLogin({params}) {
  const {username, list_id: listId} = await params;

  return <Body username={username} listId={listId}/>;
}
