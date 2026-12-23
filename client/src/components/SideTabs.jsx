import { NavLink } from 'react-router-dom';

export default function SideTabs({ base, tabs, label }) {
  return (
    <nav className="side-tabs" aria-label={label}>
      {tabs.map(({ path, name, icon: Icon }) => (
        <NavLink key={path} to={`${base}/${path}`}><Icon size={20} aria-hidden="true" /> {name}</NavLink>
      ))}
    </nav>
  );
}
