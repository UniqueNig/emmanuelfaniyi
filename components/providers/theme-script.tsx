const INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('theme')||'system';var d=t==='system'?(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):t;var c=document.documentElement.classList;c.remove('dark','light');c.add(d);document.documentElement.style.colorScheme=d;}catch(e){}})()`;

export function ThemeScript() {
  return (
    <script
      // Runs once on initial HTML load, before React hydrates.
      // Lives in a Server Component so React never re-renders it on the client.
      dangerouslySetInnerHTML={{ __html: INIT_SCRIPT }}
    />
  );
}
