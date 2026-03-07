PROJECT: GovClear — dual-portal e-governance civic grievance system
STACK: Node/Express/MongoDB backend | React 18 + Vite + Tailwind citizen portal |
AngularJS 1.8 + Bootstrap admin dashboard
RUNNING: backend port 5000 | citizen port 5173 | admin port 4200
DB: MongoDB localhost:27017/govclear

CODE RULES:

Express: always async/await with try-catch, respond { success, data, message }

React: functional components + hooks only, TailwindCSS only, no inline styles

AngularJS: $scope + $http pattern, Bootstrap 5 classes

Validation: Joi on server, React Hook Form + Yup on React client

Auth: JWT in Authorization: Bearer header, bcrypt for passwords

File uploads: Multer, MIME whitelist, max 10MB, rename to avoid collisions

Error codes: 400 validation | 401 auth | 404 not found | 409 conflict | 500 server

Never hardcode secrets — always use process.env

DEPLOYMENT READINESS (code must work with just .env swap):

MONGODB_URI: localhost → Atlas string

File storage: local uploads/ → Cloudinary

Email: Mailtrap → Brevo SMTP

CORS origins: localhost → production domains