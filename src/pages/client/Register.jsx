  import { useState } from "react";
  import { useNavigate, Link } from "react-router-dom";
  import api from "../../api/axios";
  import Steps from "../../components/common/Steps";
  import DatePicker from "react-datepicker";
  import "react-datepicker/dist/react-datepicker.css";

  import bg from "../../assets/bg-login.jpg";

  export default function Register() {
    const navigate = useNavigate();

    const [step, setStep] = useState(1);
    const [errors, setErrors] = useState({});

    const [form, setForm] = useState({
      name: "",
      email: "",
      phone: "",
      address: "",
      birth_date: null,
      password: "",
      password_confirmation: "",
    });

    const handleChange = (e) => {
      setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleDateChange = (date) => {
      setForm({ ...form, birth_date: date });
    };

    // 🔥 EMAIL REGEX
    const isValidEmail = (email) => {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    };

    const validateStep = () => {
      let newErrors = {};

      if (step === 1 && !form.name.trim()) {
        newErrors.name = "Nom obligatoire";
      }

      if (step === 2) {
        if (!form.email.trim()) {
          newErrors.email = "Email obligatoire";
        } else if (!isValidEmail(form.email)) {
          newErrors.email = "Email invalide (exemple@exemple.com)";
        }
      }

      if (step === 3) {
        if (!form.phone.trim()) newErrors.phone = "Téléphone obligatoire";
        if (!form.address.trim()) newErrors.address = "Adresse obligatoire";
        if (!form.birth_date) newErrors.birth_date = "Date obligatoire";
      }

      if (step === 4) {
        if (!form.password.trim()) {
          newErrors.password = "Mot de passe obligatoire";
        } else if (form.password.length < 8) {
          newErrors.password = "Minimum 8 caractères";
        }

        if (!form.password_confirmation.trim()) {
          newErrors.password_confirmation = "Confirmation obligatoire";
        } else if (form.password !== form.password_confirmation) {
          newErrors.password_confirmation = "Mots de passe différents";
        }
      }

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    };

    const handleNext = (e) => {
      e.preventDefault();
      if (!validateStep()) return;
      setStep((prev) => prev + 1);
    };

    const handleBack = () => {
      if (step > 1) setStep(step - 1);
    };

    const handleRegister = async (e) => {
  e.preventDefault();

  if (!validateStep()) return;

  try {
    await api.post("/register", {
      ...form,
      birth_date: form.birth_date
        ? form.birth_date.toISOString().split("T")[0]
        : null,
    });

    setTimeout(() => {
      navigate("/login");
    }, 2000);

  } catch (err) {
    console.log(err.response?.data); // 🔥 IMPORTANT DEBUG
    setErrors({ global: "Erreur lors de l'inscription" });
  }
};

    return (
      <div
        className="flex items-center justify-center bg-cover bg-center relative font-[Barlow]"
        style={{ backgroundImage: `url(${bg})`, height: "80.5vh" }}
      >
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm"></div>

        <form className="relative z-10 bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-2xl w-[400px] shadow-2xl text-white">

          <h2 className="text-3xl mb-4 text-center text-yellow-400 font-bold">
            Inscription
          </h2>

          {errors.global && (
            <p className="text-red-400 text-sm mb-3 text-center">
              {errors.global}
            </p>
          )}

          {/* STEPS */}
          <Steps step={step} />

          {/* STEP 1 */}
          {step === 1 && (
            <>
              <input
                type="text"
                name="name"
                placeholder="Nom complet"
                className="w-full p-3 mb-1 bg-black/40 border border-gray-600 rounded"
                onChange={handleChange}
              />
              {errors.name && <p className="text-red-400 text-xs">{errors.name}</p>}

              <div className="flex gap-2 mt-3">
                <button onClick={handleNext} className="w-full bg-yellow-500 py-3 rounded text-black font-bold">
                  Suivant
                </button>
              </div>
            </>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <>
              <input
                type="email"
                name="email"
                placeholder="Email"
                className="w-full p-3 mb-1 bg-black/40 border border-gray-600 rounded"
                onChange={handleChange}
              />
              {errors.email && <p className="text-red-400 text-xs">{errors.email}</p>}

              <div className="flex gap-2 mt-3">
                <button onClick={handleBack} className="w-1/2 bg-gray-600 py-3 rounded text-white">
                  Retour
                </button>

                <button onClick={handleNext} className="w-1/2 bg-yellow-500 py-3 rounded text-black font-bold">
                  Suivant
                </button>
              </div>
            </>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <>
              <input
                type="text"
                name="phone"
                placeholder="Téléphone"
                className="w-full p-3 mb-1 bg-black/40 border border-gray-600 rounded"
                onChange={handleChange}
              />
              {errors.phone && <p className="text-red-400 text-xs">{errors.phone}</p>}

              <input
                type="text"
                name="address"
                placeholder="Adresse"
                className="w-full p-3 mb-1 mt-2 bg-black/40 border border-gray-600 rounded"
                onChange={handleChange}
              />
              {errors.address && <p className="text-red-400 text-xs">{errors.address}</p>}

              {/* DATEPICKER */}
              <div className="mt-2">
                <DatePicker
  selected={form.birth_date}
  onChange={handleDateChange}
  dateFormat="dd/MM/yyyy"
  placeholderText="Date de naissance"
  className="w-full p-3 bg-black/40 border border-gray-600 rounded text-white"

  // ✅ IMPORTANT
  showYearDropdown
  scrollableYearDropdown
  yearDropdownItemNumber={100}

  // 🔥 BLOQUER FUTUR
  maxDate={new Date()}

  // 🔥 option UX
  dropdownMode="select"
/>
              </div>

              {errors.birth_date && (
                <p className="text-red-400 text-xs">{errors.birth_date}</p>
              )}

              <div className="flex gap-2 mt-3">
                <button onClick={handleBack} className="w-1/2 bg-gray-600 py-3 rounded text-white">
                  Retour
                </button>

                <button onClick={handleNext} className="w-1/2 bg-yellow-500 py-3 rounded text-black font-bold">
                  Suivant
                </button>
              </div>
            </>
          )}

          {/* STEP 4 */}
          {step === 4 && (
            <>
              <input
                type="password"
                name="password"
                placeholder="Mot de passe"
                className="w-full p-3 mb-1 bg-black/40 border border-gray-600 rounded"
                onChange={handleChange}
              />
              {errors.password && <p className="text-red-400 text-xs">{errors.password}</p>}

              <input
                type="password"
                name="password_confirmation"
                placeholder="Confirmer mot de passe"
                className="w-full p-3 mb-1 mt-2 bg-black/40 border border-gray-600 rounded"
                onChange={handleChange}
              />
              {errors.password_confirmation && (
                <p className="text-red-400 text-xs">{errors.password_confirmation}</p>
              )}

              <div className="flex gap-2 mt-3">
                <button onClick={handleBack} className="w-1/2 bg-gray-600 py-3 rounded text-white">
                  Retour
                </button>

                <button onClick={handleRegister} className="w-1/2 bg-yellow-500 py-3 rounded text-black font-bold">
                  Créer
                </button>
              </div>
            </>
          )}

          <p className="text-center mt-6 text-gray-300">
            Déjà un compte ?{" "}
            <Link to="/login" className="text-yellow-400">
              Se connecter
            </Link>
          </p>
        </form>
      </div>
    );
  }