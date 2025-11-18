import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      // Navigation
      "home": "Home",
      "features": "Features",
      "about": "About",
      "contact": "Contact",
      "login": "Login",
      "signup": "Sign Up",
      "logout": "Logout",
      
      // Auth
      "email": "Email",
      "password": "Password",
      "confirmPassword": "Confirm Password",
      "fullName": "Full Name",
      "phone": "Phone (optional)",
      "dateOfBirth": "Date of Birth",
      "country": "Country",
      "alreadyHaveAccount": "Already have an account?",
      "dontHaveAccount": "Don't have an account?",
      "signInNow": "Sign in now",
      "signUpNow": "Sign up now",
      
      // Dashboard
      "aiChat": "AI Chat",
      "healthRecords": "Health Records",
      "vaccinations": "Vaccinations",
      "healthImages": "Health Images",
      "reminders": "Reminders",
      
      // Health Chat
      "typeMessage": "Type your health question...",
      "send": "Send",
      "startRecording": "Start Recording",
      "stopRecording": "Stop Recording",
      "speaking": "Speaking...",
      "stop": "Stop",
      "listeningContinuously": "Listening continuously...",
      "startContinuousMode": "Start Continuous Conversation",
      "stopContinuousMode": "Stop Continuous Conversation",
      "continuousModeActive": "Continuous listening active - speak naturally",
      "voiceRecognitionError": "Voice recognition error",
      
      // Health Records
      "addRecord": "Add Record",
      "recordType": "Record Type",
      "title": "Title",
      "description": "Description",
      "recordedAt": "Recorded At",
      "noRecords": "No health records yet",
      
      // Vaccinations
      "addVaccination": "Add Vaccination",
      "vaccineName": "Vaccine Name",
      "dueDate": "Due Date",
      "status": "Status",
      "notes": "Notes",
      "pending": "Pending",
      "completed": "Completed",
      "markComplete": "Mark Complete",
      "noVaccinations": "No vaccinations scheduled",
      
      // Health Images
      "uploadImage": "Upload Image",
      "imageType": "Image Type",
      "analyzing": "Analyzing...",
      "analysis": "Analysis",
      "noImages": "No health images uploaded",
      
      // Reminders
      "addReminder": "Add Reminder",
      "reminderTitle": "Reminder Title",
      "reminderDate": "Date & Time",
      "noReminders": "No reminders set",
      "delete": "Delete",
      
      // Common
      "save": "Save",
      "cancel": "Cancel",
      "close": "Close",
      "loading": "Loading...",
      "uploadedOn": "Uploaded on",
      "createdAt": "Created at",
    }
  },
  es: {
    translation: {
      // Navigation
      "home": "Inicio",
      "features": "Características",
      "about": "Acerca de",
      "contact": "Contacto",
      "login": "Iniciar sesión",
      "signup": "Registrarse",
      "logout": "Cerrar sesión",
      
      // Auth
      "email": "Correo electrónico",
      "password": "Contraseña",
      "confirmPassword": "Confirmar contraseña",
      "fullName": "Nombre completo",
      "phone": "Teléfono (opcional)",
      "dateOfBirth": "Fecha de nacimiento",
      "country": "País",
      "alreadyHaveAccount": "¿Ya tienes una cuenta?",
      "dontHaveAccount": "¿No tienes una cuenta?",
      "signInNow": "Inicia sesión ahora",
      "signUpNow": "Regístrate ahora",
      
      // Dashboard
      "aiChat": "Chat IA",
      "healthRecords": "Registros de salud",
      "vaccinations": "Vacunaciones",
      "healthImages": "Imágenes de salud",
      "reminders": "Recordatorios",
      
      // Health Chat
      "typeMessage": "Escribe tu pregunta de salud...",
      "send": "Enviar",
      "startRecording": "Iniciar grabación",
      "stopRecording": "Detener grabación",
      "speaking": "Hablando...",
      "stop": "Detener",
      "listeningContinuously": "Escuchando continuamente...",
      "startContinuousMode": "Iniciar Conversación Continua",
      "stopContinuousMode": "Detener Conversación Continua",
      "continuousModeActive": "Escucha continua activa - habla naturalmente",
      "voiceRecognitionError": "Error de reconocimiento de voz",
      
      // Health Records
      "addRecord": "Agregar registro",
      "recordType": "Tipo de registro",
      "title": "Título",
      "description": "Descripción",
      "recordedAt": "Registrado el",
      "noRecords": "No hay registros de salud todavía",
      
      // Vaccinations
      "addVaccination": "Agregar vacunación",
      "vaccineName": "Nombre de la vacuna",
      "dueDate": "Fecha de vencimiento",
      "status": "Estado",
      "notes": "Notas",
      "pending": "Pendiente",
      "completed": "Completado",
      "markComplete": "Marcar como completado",
      "noVaccinations": "No hay vacunaciones programadas",
      
      // Health Images
      "uploadImage": "Subir imagen",
      "imageType": "Tipo de imagen",
      "analyzing": "Analizando...",
      "analysis": "Análisis",
      "noImages": "No hay imágenes de salud subidas",
      
      // Reminders
      "addReminder": "Agregar recordatorio",
      "reminderTitle": "Título del recordatorio",
      "reminderDate": "Fecha y hora",
      "noReminders": "No hay recordatorios configurados",
      "delete": "Eliminar",
      
      // Common
      "save": "Guardar",
      "cancel": "Cancelar",
      "close": "Cerrar",
      "loading": "Cargando...",
      "uploadedOn": "Subido el",
      "createdAt": "Creado el",
    }
  },
  fr: {
    translation: {
      // Navigation
      "home": "Accueil",
      "features": "Fonctionnalités",
      "about": "À propos",
      "contact": "Contact",
      "login": "Connexion",
      "signup": "S'inscrire",
      "logout": "Déconnexion",
      
      // Auth
      "email": "Email",
      "password": "Mot de passe",
      "confirmPassword": "Confirmer le mot de passe",
      "fullName": "Nom complet",
      "phone": "Téléphone (optionnel)",
      "dateOfBirth": "Date de naissance",
      "country": "Pays",
      "alreadyHaveAccount": "Vous avez déjà un compte?",
      "dontHaveAccount": "Vous n'avez pas de compte?",
      "signInNow": "Connectez-vous maintenant",
      "signUpNow": "Inscrivez-vous maintenant",
      
      // Dashboard
      "aiChat": "Chat IA",
      "healthRecords": "Dossiers de santé",
      "vaccinations": "Vaccinations",
      "healthImages": "Images de santé",
      "reminders": "Rappels",
      
      // Health Chat
      "typeMessage": "Tapez votre question de santé...",
      "send": "Envoyer",
      "startRecording": "Démarrer l'enregistrement",
      "stopRecording": "Arrêter l'enregistrement",
      "speaking": "En cours de lecture...",
      "stop": "Arrêter",
      "listeningContinuously": "Écoute continue...",
      "startContinuousMode": "Démarrer la Conversation Continue",
      "stopContinuousMode": "Arrêter la Conversation Continue",
      "continuousModeActive": "Écoute continue active - parlez naturellement",
      "voiceRecognitionError": "Erreur de reconnaissance vocale",
      
      // Health Records
      "addRecord": "Ajouter un dossier",
      "recordType": "Type de dossier",
      "title": "Titre",
      "description": "Description",
      "recordedAt": "Enregistré le",
      "noRecords": "Aucun dossier de santé pour le moment",
      
      // Vaccinations
      "addVaccination": "Ajouter une vaccination",
      "vaccineName": "Nom du vaccin",
      "dueDate": "Date d'échéance",
      "status": "Statut",
      "notes": "Notes",
      "pending": "En attente",
      "completed": "Terminé",
      "markComplete": "Marquer comme terminé",
      "noVaccinations": "Aucune vaccination programmée",
      
      // Health Images
      "uploadImage": "Télécharger une image",
      "imageType": "Type d'image",
      "analyzing": "Analyse en cours...",
      "analysis": "Analyse",
      "noImages": "Aucune image de santé téléchargée",
      
      // Reminders
      "addReminder": "Ajouter un rappel",
      "reminderTitle": "Titre du rappel",
      "reminderDate": "Date et heure",
      "noReminders": "Aucun rappel configuré",
      "delete": "Supprimer",
      
      // Common
      "save": "Enregistrer",
      "cancel": "Annuler",
      "close": "Fermer",
      "loading": "Chargement...",
      "uploadedOn": "Téléchargé le",
      "createdAt": "Créé le",
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
