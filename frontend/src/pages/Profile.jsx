
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Briefcase,
  Save,
  ArrowLeft
} from "lucide-react";

function Profile() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  // Fetch user profile
  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await fetch(
          "http://localhost:5000/api/auth/profile",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (response.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }

        if (!response.ok) {
          throw new Error(data.message || "Unable to load profile");
        }

        setFormData({
          name: data.user.name,
          email: data.user.email,
          role: data.user.role
        });

      } catch (error) {
        setMessage(error.message);
        setMessageType("error");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Update profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMessage("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(
        "http://localhost:5000/api/auth/profile",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            name: formData.name.trim(),
            email: formData.email.trim()
          })
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Profile update failed");
      }

      setFormData({
        name: data.user.name,
        email: data.user.email,
        role: data.user.role
      });

      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      setMessage("Profile updated successfully!");
      setMessageType("success");

    } catch (error) {
      setMessage(error.message);
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  };

  // Loading screen
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="text-lg font-semibold text-blue-700">
          Loading your profile...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-6 md:p-10">

      <div className="mx-auto max-w-2xl">

        <Link
          to="/dashboard"
          className="mb-8 flex items-center gap-2 text-blue-700 hover:text-blue-900"
        >
          <ArrowLeft size={20} />
          Back to Dashboard
        </Link>

        <div className="rounded-2xl bg-white p-8 shadow-lg">

          {/* Profile Heading */}
          <div className="mb-8">

            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
              <User size={32} className="text-blue-700" />
            </div>

            <h1 className="text-3xl font-bold text-slate-800">
              My Profile
            </h1>

            <p className="mt-2 text-slate-500">
              View and update your personal information.
            </p>

          </div>

          {/* Success / Error Message */}
          {message && (
            <div
              className={`mb-5 rounded-lg p-3 ${
                messageType === "success"
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Full Name */}
            <div>
              <label className="mb-2 block font-medium">
                Full Name
              </label>

              <div className="flex items-center gap-3 rounded-lg border p-3">
                <User size={20} className="text-slate-400" />

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  className="w-full outline-none"
                  required
                  minLength={2}
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block font-medium">
                Email Address
              </label>

              <div className="flex items-center gap-3 rounded-lg border p-3">
                <Mail size={20} className="text-slate-400" />

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  className="w-full outline-none"
                  required
                />
              </div>
            </div>

            {/* Account Type */}
            <div>
              <label className="mb-2 block font-medium">
                Account Type
              </label>

              <div className="flex items-center gap-3 rounded-lg border bg-slate-50 p-3">
                <Briefcase size={20} className="text-slate-400" />

                <input
                  type="text"
                  value={formData.role}
                  className="w-full bg-transparent capitalize outline-none"
                  disabled
                />
              </div>
            </div>

            {/* Save Button */}
            <button
              type="submit"
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={20} />

              {saving ? "Saving..." : "Save Changes"}
            </button>

          </form>

        </div>
      </div>
    </div>
  );
}

export default Profile;
