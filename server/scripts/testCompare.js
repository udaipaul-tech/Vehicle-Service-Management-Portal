const bcrypt = require('bcryptjs');
const hash = '$2b$10$.dNaQ37UcMRjty13tQtDmuCoWoTRSbGKxG35S3bSlLLmmztuGoghu';
(async () => {
  const ok = await bcrypt.compare('Admin@123', hash);
  console.log('Compare result:', ok);
})();
