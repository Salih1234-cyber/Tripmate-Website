import { useState } from "react";

export default function SearchBar({ initialValue = "", onSearch, placeholder = "Search destinations, attractions..." }) {
  const [value, setValue] = useState(initialValue);

  const submit = (e) => {
    e.preventDefault();
    onSearch(value.trim());
  };

  return (
    <form className="searchbar" onSubmit={submit} role="search">
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        aria-label="Search"
      />
      <button className="btn" type="submit">Search</button>
    </form>
  );
}
