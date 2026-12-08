type Tag = "span";

export function TextPair({
  en,
  fi,
  className = "",
  as: TagName = "span",
}: {
  en: string;
  fi: string;
  className?: string;
  as?: Tag;
}) {
  const classes = className.trim();
  return (
    <>
      <TagName className={classes ? `lang-en ${classes}` : "lang-en"}>{en}</TagName>
      <TagName className={classes ? `lang-fi ${classes}` : "lang-fi"}>{fi}</TagName>
    </>
  );
}
