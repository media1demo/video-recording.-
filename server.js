const express = require('express');
const multer = require('multer');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

const app = express();
const upload = multer({ dest: 'uploads/' });

if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');
if (!fs.existsSync('output')) fs.mkdirSync('output');

app.use(express.static('public')); // put index.html in /public

app.post('/upload', upload.single('video'), (req, res) => {
  const inputPath = req.file.path;
  const outputFile = `output_${Date.now()}.mp4`;
  const outputPath = path.join(__dirname, 'output', outputFile);

  const cmd = `ffmpeg -i "${inputPath}" -c:v libx264 -preset fast -crf 22 -c:a aac "${outputPath}"`;

  exec(cmd, (err) => {
    fs.unlink(inputPath, () => {}); // cleanup webm upload
    if (err) {
      console.error(err);
      return res.status(500).send('Conversion failed');
    }
    res.download(outputPath, 'recording.mp4', () => {
      fs.unlink(outputPath, () => {}); // cleanup after download
    });
  });
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
