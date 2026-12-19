import { Link } from 'react-router-dom';

// Internal paths ("/menu", "/#contact") use the router; everything else is a normal link.
export default function SmartLink({ href, children, ...props }) {
  if (href?.startsWith('/')) {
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