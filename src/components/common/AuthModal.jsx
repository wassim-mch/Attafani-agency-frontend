import { Link } from "react-router-dom";

export default function AuthModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-[90%] max-w-md text-center shadow-lg">
        
        <h2 className="text-xl font-bold mb-3 text-red-600">
          Vous n’êtes pas connecté
        </h2>

        <p className="text-gray-600 mb-6">
          Vous devez vous connecter pour valider votre réservation.
        </p>

        <div className="flex gap-3 justify-center">
          <Link
            to="/login"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg"
          >
            Se connecter
          </Link>

          <button
            onClick={onClose}
            className="bg-gray-200 px-4 py-2 rounded-lg"
          >
            Annuler
          </button>
        </div>

      </div>
    </div>
  );
}