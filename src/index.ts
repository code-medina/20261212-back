import 'dotenv/config';
import app from './app.js';
const PORT = process.env.APP_PORT || 8888;

app.listen(PORT, () => console.log(`server run on http://localhost:${PORT}`));
