const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const app = express();
app.use(cors());
app.use(express.json());

const DATA_FILE = path.join(__dirname, 'data.json');
const UPLOAD_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

function readData() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return { photos: [], poems: [], comments: [] };
  }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

app.get('/api/photos', (req, res) => {
  const data = readData();
  res.json(data.photos);
});

app.post('/api/photos', upload.single('image'), (req, res) => {
  const data = readData();
  const { caption } = req.body;
  const url = req.file ? '/uploads/' + path.basename(req.file.path) : req.body.url;
  const photo = { url, caption };
  data.photos.push(photo);
  writeData(data);
  res.status(201).json(photo);
});

app.get('/api/poems', (req, res) => {
  const data = readData();
  res.json(data.poems);
});

app.post('/api/poems', (req, res) => {
  const data = readData();
  const poem = { title: req.body.title || '', text: req.body.text || '' };
  data.poems.push(poem);
  writeData(data);
  res.status(201).json(poem);
});

app.get('/api/comments', (req, res) => {
  const data = readData();
  res.json(data.comments);
});

app.post('/api/comments', (req, res) => {
  const data = readData();
  const comment = { name: req.body.name || 'Anonymous', text: req.body.text || '' };
  data.comments.push(comment);
  writeData(data);
  res.status(201).json(comment);
});

app.use('/uploads', express.static(UPLOAD_DIR));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Backend listening on http://localhost:${PORT}`));
