export function Picture({ word }: { word: string }) {
  return (
    <img
      className="picture"
      src={"/ipa/art/" + word + ".svg"}
      alt=""
      loading="lazy"
      width="64"
      height="64"
    />
  );
}
