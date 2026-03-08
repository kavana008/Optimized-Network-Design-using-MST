import React, { useState } from "react";
import LoginComponent from "./LoginComponent";
import MSTComponent from "./MSTComponent";

function App() {
  const [loggedIn, setLoggedIn] = useState(false);

  const handleLoginSuccess = () => {
    setLoggedIn(true);
  };

  const handleLogout = () => {
    setLoggedIn(false);
  };

  return (
    <div className="App">
      <h1>MST Project</h1>
      {loggedIn ? (
        <>
          <button onClick={handleLogout}>Logout</button>
          <MSTComponent />
        </>
      ) : (
        <LoginComponent onLoginSuccess={handleLoginSuccess} />
      )}
    </div>
  );
}

export default App;
