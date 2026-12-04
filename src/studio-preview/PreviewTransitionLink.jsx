import { flushSync } from "react-dom";
import { Link, useNavigate } from "react-router-dom";

export default function PreviewTransitionLink({ to, children, ...props }) {
  const navigate = useNavigate();

  function handleClick(event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || !document.startViewTransition ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    event.preventDefault();
    document.startViewTransition(() => flushSync(() => navigate(to)));
  }

  return <Link {...props} to={to} onClick={handleClick}>{children}</Link>;
}
