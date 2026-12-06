import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

// Temporary admin authentication
const users = {
  admin: {
    email: "admin@medicare.com",
    password: "@admin",
    route: "/AdminDashboard",
  },
};

// Save shared API credentials for the logged-in role
const saveApiCredentials = (role) => {
  const credentials = {
    admin: [
      import.meta.env.VITE_API_ADMIN_USERNAME,
      import.meta.env.VITE_API_ADMIN_PASSWORD,
    ],
    doctor: [
      import.meta.env.VITE_API_DOCTOR_USERNAME,
      import.meta.env.VITE_API_DOCTOR_PASSWORD,
    ],
    patient: [
      import.meta.env.VITE_API_PATIENT_USERNAME,
      import.meta.env.VITE_API_PATIENT_PASSWORD,
    ],
  };

  const [username, password] = credentials[role] || [];

  if (!username || !password) {
    throw new Error(`API credentials missing for ${role}`);
  }

  localStorage.setItem("apiAuth", btoa(`${username}:${password}`));
};

function LoginModal({ isOpen, role, onClose }) {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    reset({
      email: "",
      password: "",
    });
  }, [role, isOpen, reset]);

  const onSubmit = async (data) => {
    // DOCTOR LOGIN
    if (role === "doctor") {
      try {
        const response = await fetch(
          "http://localhost:8080/api/auth/doctor/login",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              email: data.email,
              password: data.password,
            }),
          },
        );

        const result = await response.json();

        if (!response.ok) {
          setError("password", {
            type: "server",
            message: result.message || "Invalid email or password",
          });
          return;
        }

        saveApiCredentials("doctor");
        localStorage.setItem("doctor", JSON.stringify(result));

        onClose();
        navigate("/DoctorDashboard");
        return;
      } catch (error) {
        console.error("Doctor login error:", error);
        setError("root", {
          message: error.message.includes("API credentials")
            ? error.message
            : "Unable to connect to server",
        });
        return;
      }
    }

    // PATIENT LOGIN
    if (role === "patient") {
      try {
        const response = await fetch(
          "http://localhost:8080/api/patients/login",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              email: data.email,
              password: data.password,
            }),
          },
        );

        const result = await response.json();

        if (!response.ok) {
          setError("password", {
            type: "server",
            message: result.message || "Invalid email or password",
          });
          return;
        }

        saveApiCredentials("patient");
        localStorage.setItem("patient", JSON.stringify(result));

        onClose();
        navigate("/PatientDashboard");
        return;
      } catch (error) {
        console.error("Patient login error:", error);
        setError("root", {
          message: error.message.includes("API credentials")
            ? error.message
            : "Unable to connect to server",
        });
        return;
      }
    }

    // ADMIN LOGIN
    if (role === "admin") {
      const currentUser = users.admin;

      if (
        data.email === currentUser.email &&
        data.password === currentUser.password
      ) {
        try {
          saveApiCredentials("admin");
          onClose();
          navigate(currentUser.route);
        } catch (error) {
          setError("root", {
            message: error.message,
          });
        }
      } else {
        setError("password", {
          type: "server",
          message: "Invalid email or password",
        });
      }

      return;
    }

    setError("root", {
      message: "Invalid login role",
    });
  };

  if (!isOpen) return null;

  const config = {
    doctor: {
      icon: "👨‍⚕️",
      title: "Doctor Login",
      subtitle: "Access your doctor dashboard",
      placeholder: "doctor@medicare.com",
    },
    patient: {
      icon: "⚕️",
      title: "Patient Login",
      subtitle: "Manage your health records and appointments",
      placeholder: "patient@example.com",
    },
    admin: {
      icon: "👨🏻‍💻",
      title: "Admin Login",
      subtitle: "Access the hospital management panel",
      placeholder: "admin@medicare.com",
    },
  };

  const current = config[role] || config.doctor;

  return (
    <>
      <div className="modal-overlay" id="modal-overlay" onClick={onClose} />

      <div className="login-modal" id={`${role}-login-modal`}>
        <div className="login-form-container">
          <button type="button" className="close-modal-btn" onClick={onClose}>
            &times;
          </button>

          <div className="modal-header">
            <span className={`modal-icon ${role}`}>{current.icon}</span>

            <h2 className="modal-heading">{current.title}</h2>
            <p className="modal-subtitle">{current.subtitle}</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit(onSubmit)}>
            <div className="form-group">
              <label htmlFor={`${role}-email`} className="form-label">
                Email Address
              </label>

              <input
                id={`${role}-email`}
                type="email"
                className={`form-input ${
                  errors.email ? "form-input--error" : ""
                }`}
                placeholder={current.placeholder}
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Enter a valid email",
                  },
                })}
              />

              {errors.email && (
                <span className="form-error">{errors.email.message}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor={`${role}-password`} className="form-label">
                Password
              </label>

              <input
                id={`${role}-password`}
                type="password"
                className={`form-input ${
                  errors.password ? "form-input--error" : ""
                }`}
                placeholder="Enter your password"
                {...register("password", {
                  required: "Password is required",
                })}
              />

              {errors.password && (
                <span className="form-error">{errors.password.message}</span>
              )}
            </div>

            {errors.root && (
              <span className="form-error">{errors.root.message}</span>
            )}

            <button
              type="submit"
              className="btn btn-primary full-width"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "Logging in..."
                : `Login as ${role.charAt(0).toUpperCase() + role.slice(1)}`}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

export default LoginModal;
