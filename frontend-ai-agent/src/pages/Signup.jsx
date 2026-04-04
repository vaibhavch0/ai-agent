const handleSignup = async (e) => {
  e.preventDefault();

  if (!form.email || !form.password) {
    alert("All fields are required");
    return;
  }

  if (form.password.length < 6) {
    alert("Password must be at least 6 characters");
    return;
  }

  setLoading(true);

  try {
    const res = await fetch(
      `${import.meta.env.VITE_SERVER_URL}/auth/signup`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      }
    );

    let data;
    try {
      data = await res.json();
    } catch {
      data = { message: "Invalid server response" };
    }

    if (res.ok) {
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      navigate("/");
    } else {
      alert(data.message || "Signup failed");
    }
  } catch (err) {
    alert("Something went wrong");
    console.error(err);
  } finally {
    setLoading(false);
  }
};