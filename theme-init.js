/* Runs before first paint so the saved or device theme applies with no flash. */
(function(){var t=null;try{t=localStorage.getItem("rateo-theme")}catch(e){}if(t!=="light"&&t!=="dark"){t=window.matchMedia&&matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light"}document.documentElement.setAttribute("data-theme",t)})()
