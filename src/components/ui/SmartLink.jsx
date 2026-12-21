import { Link } from 'react-router-dom';

// "/menu", "/#contact" and "#footer" use the router (so nothing reloads and the scroll is smooth);
// everything else (https://..., tel:...) is a normal link.
export default function SmartLink({ href, children, ...props }) {
  if (href?.startsWith('/') || href?.startsWith('#')) {
    return (
      <Link to={href} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} {...props}>
      {children}
    </a>
  );
}