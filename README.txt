ANKYLOSAURUS — spacing and accordion update
Upload index.html, style.css, content.js, app.js, and img/ to the repository root (not the ZIP itself).
- All six accordions start closed each time the page loads. Click a heading to open or close it.
- Shared centered 769/837 content width, consistent dividers, header/body padding, three-column gaps,
  and natural content heights replace the previous fixed expanded heights.
- DANGER lettering uses opaque original glyph fills without extra masked outlines.
  Banner border and pictogram pair aligned; WANTED period removed from the actual SVG.
- Existing saved content, Supabase configuration, image URLs and admin editor retained.
  Older saved WANTED. title is normalized in memory when its section ref is wanted;
  no automatic database write. Existing migration/backup handling for unversioned content remains.
- Verified: JavaScript syntax, mock DOM and Supabase for six closed sections and existing saved data,
  admin editor, local asset references, SVG XML and rendered danger/wanted art.
  Live browser layout, authentication and deployment have not been verified or changed.
