const express = require('express');
const session = require('express-session');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ===== MIDDLEWARE =====
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('public'));

app.use(session({
    secret: 'rahasia_piala_dunia_2026',
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));

app.set('view engine', 'ejs');
app.set('views', './views');

// ================================================================
// 1. PASTIKAN FOLDER & FILE DATA ADA
// ================================================================
function ensureDataFiles() {
    const dataDir = path.join(__dirname, 'data');
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
        console.log('📁 Folder data dibuat');
    }

    // File bracket.json
    const bracketPath = path.join(dataDir, 'bracket.json');
    if (!fs.existsSync(bracketPath)) {
        const defaultBracket = {
            "rounds": {
                "16": [
                    { "matchId": "M74", "team1": "Jerman", "team2": "Paraguay", "winner": null },
                    { "matchId": "M76", "team1": "Prancis", "team2": "Swedia", "winner": null },
                    { "matchId": "M73", "team1": "Afrika Selatan", "team2": "Kanada", "winner": null },
                    { "matchId": "M75", "team1": "Belanda", "team2": "Maroko", "winner": null },
                    { "matchId": "M84", "team1": "Portugal", "team2": "Kroasia", "winner": null },
                    { "matchId": "M83", "team1": "Spanyol", "team2": "Austria", "winner": null },
                    { "matchId": "M82", "team1": "USA", "team2": "Bosnia", "winner": null },
                    { "matchId": "M81", "team1": "Belgia", "team2": "Senegal", "winner": null },
                    { "matchId": "M77", "team1": "Brasil", "team2": "Jepang", "winner": null },
                    { "matchId": "M78", "team1": "Pantai Gading", "team2": "Norwegia", "winner": null },
                    { "matchId": "M79", "team1": "Meksiko", "team2": "Ekuador", "winner": null },
                    { "matchId": "M80", "team1": "Inggris", "team2": "DR Kongo", "winner": null },
                    { "matchId": "M87", "team1": "Argentina", "team2": "Tanjung Verde", "winner": null },
                    { "matchId": "M86", "team1": "Australia", "team2": "Mesir", "winner": null },
                    { "matchId": "M85", "team1": "Swiss", "team2": "Aljazair", "winner": null },
                    { "matchId": "M88", "team1": "Kolombia", "team2": "Ghana", "winner": null }
                ],
                "8": [
                    { "matchId": "M89", "team1": null, "team2": null, "winner": null },
                    { "matchId": "M90", "team1": null, "team2": null, "winner": null },
                    { "matchId": "M91", "team1": null, "team2": null, "winner": null },
                    { "matchId": "M92", "team1": null, "team2": null, "winner": null },
                    { "matchId": "M93", "team1": null, "team2": null, "winner": null },
                    { "matchId": "M94", "team1": null, "team2": null, "winner": null },
                    { "matchId": "M95", "team1": null, "team2": null, "winner": null },
                    { "matchId": "M96", "team1": null, "team2": null, "winner": null }
                ],
                "4": [
                    { "matchId": "M97", "team1": null, "team2": null, "winner": null },
                    { "matchId": "M98", "team1": null, "team2": null, "winner": null },
                    { "matchId": "M99", "team1": null, "team2": null, "winner": null },
                    { "matchId": "M100", "team1": null, "team2": null, "winner": null }
                ],
                "2": [
                    { "matchId": "M101", "team1": null, "team2": null, "winner": null },
                    { "matchId": "M102", "team1": null, "team2": null, "winner": null }
                ],
                "final": [
                    { "matchId": "M104", "team1": null, "team2": null, "winner": null }
                ]
            }
        };
        fs.writeFileSync(bracketPath, JSON.stringify(defaultBracket, null, 2));
        console.log('📄 File bracket.json dibuat dengan default');
    }

    // File hasil.json
    const hasilPath = path.join(dataDir, 'hasil.json');
    if (!fs.existsSync(hasilPath)) {
        fs.writeFileSync(hasilPath, JSON.stringify({}));
        console.log('📄 File hasil.json dibuat');
    }

    // File peserta.json (jika tidak ada, buat default dari daftar)
    const pesertaPath = path.join(dataDir, 'peserta.json');
    if (!fs.existsSync(pesertaPath)) {
        const defaultPeserta = [
            "Alfin", "Ilyas", "Alviyan", "Anggoro", "Taib", "Rosid",
            "Farid", "Komeng", "Warsidi", "Pak Tri", "Pak Arif",
            "Widi", "Dani", "Gilar", "Adrian", "Irul"
        ];
        fs.writeFileSync(pesertaPath, JSON.stringify(defaultPeserta, null, 2));
        console.log('📄 File peserta.json dibuat dengan default');
    }

    // File countries.json (jika tidak ada, buat default)
    const countriesPath = path.join(dataDir, 'countries.json');
    if (!fs.existsSync(countriesPath)) {
        const defaultCountries = {
            "unggulan": [
                { "id": 1, "name": "Argentina", "code": "ar", "bracket": "R" },
                { "id": 2, "name": "Prancis", "code": "fr", "bracket": "L" },
                { "id": 3, "name": "Jerman", "code": "de", "bracket": "L" },
                { "id": 4, "name": "Portugal", "code": "pt", "bracket": "L" },
                { "id": 5, "name": "Brasil", "code": "br", "bracket": "R" },
                { "id": 6, "name": "Belanda", "code": "nl", "bracket": "L" },
                { "id": 7, "name": "Spanyol", "code": "es", "bracket": "L" },
                { "id": 8, "name": "Inggris", "code": "gb-eng", "bracket": "R" },
                { "id": 9, "name": "Kolombia", "code": "co", "bracket": "R" },
                { "id": 10, "name": "Meksiko", "code": "mx", "bracket": "R" },
                { "id": 11, "name": "Swiss", "code": "ch", "bracket": "L" },
                { "id": 12, "name": "USA", "code": "us", "bracket": "R" },
                { "id": 13, "name": "Belgia", "code": "be", "bracket": "L" },
                { "id": 14, "name": "Maroko", "code": "ma", "bracket": "L" },
                { "id": 15, "name": "Norwegia", "code": "no", "bracket": "R" },
                { "id": 16, "name": "Jepang", "code": "jp", "bracket": "R" }
            ],
            "underdog": [
                { "id": 1, "name": "Afrika Selatan", "code": "za", "bracket": "L" },
                { "id": 2, "name": "Kanada", "code": "ca", "bracket": "L" },
                { "id": 3, "name": "Australia", "code": "au", "bracket": "R" },
                { "id": 4, "name": "Pantai Gading", "code": "ci", "bracket": "R" },
                { "id": 5, "name": "Mesir", "code": "eg", "bracket": "R" },
                { "id": 6, "name": "Tanjung Verde", "code": "cv", "bracket": "R" },
                { "id": 7, "name": "Paraguay", "code": "py", "bracket": "L" },
                { "id": 8, "name": "Ghana", "code": "gh", "bracket": "R" },
                { "id": 9, "name": "Bosnia", "code": "ba", "bracket": "L" },
                { "id": 10, "name": "Swedia", "code": "se", "bracket": "L" },
                { "id": 11, "name": "Senegal", "code": "sn", "bracket": "L" },
                { "id": 12, "name": "Ekuador", "code": "ec", "bracket": "R" },
                { "id": 13, "name": "Kroasia", "code": "hr", "bracket": "R" },
                { "id": 14, "name": "Austria", "code": "at", "bracket": "L" },
                { "id": 15, "name": "Aljazair", "code": "dz", "bracket": "L" },
                { "id": 16, "name": "DR Kongo", "code": "cd", "bracket": "R" }
            ]
        };
        fs.writeFileSync(countriesPath, JSON.stringify(defaultCountries, null, 2));
        console.log('📄 File countries.json dibuat dengan default');
    }
}

// Panggil fungsi inisialisasi
ensureDataFiles();

// ================================================================
// 2. FUNGSI BACA/TULIS DATA (AMAN)
// ================================================================
function bacaData(file) {
    try {
        const filePath = path.join(__dirname, 'data', file);
        if (!fs.existsSync(filePath)) {
            console.warn(`⚠️ File ${file} tidak ditemukan, buat baru`);
            fs.writeFileSync(filePath, JSON.stringify({}));
            return {};
        }
        const data = fs.readFileSync(filePath, 'utf8');
        if (!data.trim()) {
            console.warn(`⚠️ File ${file} kosong, return {}`);
            return {};
        }
        return JSON.parse(data);
    } catch (err) {
        console.error(`❌ Error baca file ${file}:`, err.message);
        return {};
    }
}

function tulisData(file, data) {
    try {
        const filePath = path.join(__dirname, 'data', file);
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
        return true;
    } catch (err) {
        console.error(`❌ Error tulis file ${file}:`, err.message);
        return false;
    }
}

// ================================================================
// 3. FLAG MAP & FUNGSI BANTUAN
// ================================================================
const flagMap = {
    'Afrika Selatan': '🇿🇦', 'Kanada': '🇨🇦', 'Jerman': '🇩🇪', 'Paraguay': '🇵🇾',
    'Belanda': '🇳🇱', 'Maroko': '🇲🇦', 'Prancis': '🇫🇷', 'Swedia': '🇸🇪',
    'Brasil': '🇧🇷', 'Jepang': '🇯🇵', 'Pantai Gading': '🇨🇮', 'Norwegia': '🇳🇴',
    'Meksiko': '🇲🇽', 'Ekuador': '🇪🇨', 'Inggris': '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'DR Kongo': '🇨🇩',
    'Belgia': '🇧🇪', 'Senegal': '🇸🇳', 'USA': '🇺🇸', 'Bosnia': '🇧🇦',
    'Spanyol': '🇪🇸', 'Austria': '🇦🇹', 'Portugal': '🇵🇹', 'Kroasia': '🇭🇷',
    'Swiss': '🇨🇭', 'Aljazair': '🇩🇿', 'Australia': '🇦🇺', 'Mesir': '🇪🇬',
    'Argentina': '🇦🇷', 'Tanjung Verde': '🇨🇻', 'Kolombia': '🇨🇴', 'Ghana': '🇬🇭'
};

function getFlag(nama) {
    return flagMap[nama] || '🏳️';
}

function getStatusIcon(namaTim, hasil) {
    if (!namaTim) return '⚪';
    for (let nama in hasil) {
        const data = hasil[nama];
        if (data.unggulan && data.unggulan.name === namaTim) {
            return data.statusUnggulan === 'alive' ? '✅' : '❌';
        }
        if (data.underdog && data.underdog.name === namaTim) {
            return data.statusUnderdog === 'alive' ? '✅' : '❌';
        }
    }
    return '⚪';
}

function getNegaraTerambil(hasil) {
    const terambil = [];
    for (let nama in hasil) {
        const data = hasil[nama];
        if (data.unggulan) terambil.push(data.unggulan.name);
        if (data.underdog) terambil.push(data.underdog.name);
    }
    return terambil;
}

// ================================================================
// 4. UPDATE BRACKET (LENGKAP DENGAN GUARD)
// ================================================================
function updateBracket(hasil) {
    let bracket = bacaData('bracket.json');

    // Guard: jika bracket tidak valid, buat ulang
    if (!bracket.rounds || !bracket.rounds['16']) {
        console.warn('⚠️ bracket.json rusak, buat ulang');
        ensureDataFiles(); // buat ulang file
        bracket = bacaData('bracket.json');
        if (!bracket.rounds || !bracket.rounds['16']) {
            console.error('❌ Gagal membuat bracket.json default');
            return bracket;
        }
    }

    // Reset winner & team1/team2 (kecuali 16 besar)
    for (let round in bracket.rounds) {
        bracket.rounds[round].forEach(m => m.winner = null);
        if (round !== '16') {
            bracket.rounds[round].forEach(m => {
                m.team1 = null;
                m.team2 = null;
            });
        }
    }

    const r16 = bracket.rounds['16'] || [];

    // --- 32 BESAR ---
    r16.forEach(m => {
        let t1Ada = false, t2Ada = false;
        let s1 = 'eliminasi', s2 = 'eliminasi';
        for (let nama in hasil) {
            const data = hasil[nama];
            ['unggulan', 'underdog'].forEach(tipe => {
                if (data[tipe] && data[tipe].name === m.team1) { t1Ada = true; s1 = data[`status${tipe.charAt(0).toUpperCase() + tipe.slice(1)}`]; }
                if (data[tipe] && data[tipe].name === m.team2) { t2Ada = true; s2 = data[`status${tipe.charAt(0).toUpperCase() + tipe.slice(1)}`]; }
            });
        }
        if (t1Ada && t2Ada) {
            if (s1 === 'alive' && s2 !== 'alive') m.winner = m.team1;
            else if (s2 === 'alive' && s1 !== 'alive') m.winner = m.team2;
        }
    });

    // --- 16 BESAR ---
    const r8 = bracket.rounds['8'] || [];
    const pairs8 = [[0,1],[2,3],[4,5],[6,7],[8,9],[10,11],[12,13],[14,15]];
    pairs8.forEach((pair, idx) => {
        const w1 = r16[pair[0]]?.winner || null;
        const w2 = r16[pair[1]]?.winner || null;
        if (w1 !== null && w2 !== null) {
            r8[idx].team1 = w1;
            r8[idx].team2 = w2;
            let s1 = 'eliminasi', s2 = 'eliminasi';
            for (let nama in hasil) {
                const data = hasil[nama];
                ['unggulan', 'underdog'].forEach(tipe => {
                    if (data[tipe] && data[tipe].name === w1) s1 = data[`status${tipe.charAt(0).toUpperCase() + tipe.slice(1)}`];
                    if (data[tipe] && data[tipe].name === w2) s2 = data[`status${tipe.charAt(0).toUpperCase() + tipe.slice(1)}`];
                });
            }
            if (s1 === 'alive' && s2 !== 'alive') r8[idx].winner = w1;
            else if (s2 === 'alive' && s1 !== 'alive') r8[idx].winner = w2;
        }
    });

    // --- 8 BESAR ---
    const r4 = bracket.rounds['4'] || [];
    const pairs4 = [[0,1],[2,3],[4,5],[6,7]];
    pairs4.forEach((pair, idx) => {
        const w1 = r8[pair[0]]?.winner || null;
        const w2 = r8[pair[1]]?.winner || null;
        if (w1 !== null && w2 !== null) {
            r4[idx].team1 = w1;
            r4[idx].team2 = w2;
            let s1 = 'eliminasi', s2 = 'eliminasi';
            for (let nama in hasil) {
                const data = hasil[nama];
                ['unggulan', 'underdog'].forEach(tipe => {
                    if (data[tipe] && data[tipe].name === w1) s1 = data[`status${tipe.charAt(0).toUpperCase() + tipe.slice(1)}`];
                    if (data[tipe] && data[tipe].name === w2) s2 = data[`status${tipe.charAt(0).toUpperCase() + tipe.slice(1)}`];
                });
            }
            if (s1 === 'alive' && s2 !== 'alive') r4[idx].winner = w1;
            else if (s2 === 'alive' && s1 !== 'alive') r4[idx].winner = w2;
        }
    });

    // --- SEMIFINAL ---
    const r2 = bracket.rounds['2'] || [];
    const w4 = r4.map(m => m.winner);
    if (w4[0] !== null && w4[1] !== null) {
        r2[0].team1 = w4[0];
        r2[0].team2 = w4[1];
        let s1 = 'eliminasi', s2 = 'eliminasi';
        for (let nama in hasil) {
            const data = hasil[nama];
            ['unggulan', 'underdog'].forEach(tipe => {
                if (data[tipe] && data[tipe].name === w4[0]) s1 = data[`status${tipe.charAt(0).toUpperCase() + tipe.slice(1)}`];
                if (data[tipe] && data[tipe].name === w4[1]) s2 = data[`status${tipe.charAt(0).toUpperCase() + tipe.slice(1)}`];
            });
        }
        if (s1 === 'alive' && s2 !== 'alive') r2[0].winner = w4[0];
        else if (s2 === 'alive' && s1 !== 'alive') r2[0].winner = w4[1];
    }
    if (w4[2] !== null && w4[3] !== null) {
        r2[1].team1 = w4[2];
        r2[1].team2 = w4[3];
        let s1 = 'eliminasi', s2 = 'eliminasi';
        for (let nama in hasil) {
            const data = hasil[nama];
            ['unggulan', 'underdog'].forEach(tipe => {
                if (data[tipe] && data[tipe].name === w4[2]) s1 = data[`status${tipe.charAt(0).toUpperCase() + tipe.slice(1)}`];
                if (data[tipe] && data[tipe].name === w4[3]) s2 = data[`status${tipe.charAt(0).toUpperCase() + tipe.slice(1)}`];
            });
        }
        if (s1 === 'alive' && s2 !== 'alive') r2[1].winner = w4[2];
        else if (s2 === 'alive' && s1 !== 'alive') r2[1].winner = w4[3];
    }

    // --- FINAL ---
    const rFinal = bracket.rounds['final'] || [];
    const w2 = r2.map(m => m.winner);
    if (w2[0] !== null && w2[1] !== null) {
        rFinal[0].team1 = w2[0];
        rFinal[0].team2 = w2[1];
        let s1 = 'eliminasi', s2 = 'eliminasi';
        for (let nama in hasil) {
            const data = hasil[nama];
            ['unggulan', 'underdog'].forEach(tipe => {
                if (data[tipe] && data[tipe].name === w2[0]) s1 = data[`status${tipe.charAt(0).toUpperCase() + tipe.slice(1)}`];
                if (data[tipe] && data[tipe].name === w2[1]) s2 = data[`status${tipe.charAt(0).toUpperCase() + tipe.slice(1)}`];
            });
        }
        if (s1 === 'alive' && s2 !== 'alive') rFinal[0].winner = w2[0];
        else if (s2 === 'alive' && s1 !== 'alive') rFinal[0].winner = w2[1];
    }

    tulisData('bracket.json', bracket);
    return bracket;
}

// ================================================================
// 5. ROUTES
// ================================================================

// Login page
app.get('/', (req, res) => {
    if (req.session.user) return res.redirect('/gacha');
    res.render('login', { error: null });
});

app.post('/login', (req, res) => {
    try {
        const nama = req.body.nama.trim();
        console.log(`🔐 Login attempt: ${nama}`);
        const peserta = bacaData('peserta.json');
        if (!nama) return res.render('login', { error: 'Nama tidak boleh kosong!' });
        if (!peserta.includes(nama)) return res.render('login', { error: 'Nama tidak terdaftar!' });
        req.session.user = nama;
        console.log(`✅ Login success: ${nama}`);
        res.redirect('/gacha');
    } catch (err) {
        console.error('❌ Login error:', err);
        res.status(500).send('Internal Server Error');
    }
});

// Gacha page
app.get('/gacha', (req, res) => {
    if (!req.session.user) return res.redirect('/');
    const user = req.session.user;
    const hasil = bacaData('hasil.json');
    const bracket = updateBracket(hasil);
    res.render('gacha', {
        user: user,
        dataUser: hasil[user] || null,
        isAlfin: user === 'Alfin',
        bracket: bracket,
        getFlag: getFlag,
        getStatusIcon: (nama) => getStatusIcon(nama, hasil)
    });
});

// Proses gacha
app.post('/gacha', (req, res) => {
    if (!req.session.user) return res.status(401).json({ error: 'Login dulu!' });
    const user = req.session.user;
    const hasil = bacaData('hasil.json');
    if (hasil[user]) return res.json({ error: 'Sudah gacha!' });

    const countries = bacaData('countries.json');
    const semuaUnggulan = countries.unggulan || [];
    const semuaUnderdog = countries.underdog || [];

    const terambil = getNegaraTerambil(hasil);
    const unggulanTersisa = semuaUnggulan.filter(u => !terambil.includes(u.name));
    const underdogTersisa = semuaUnderdog.filter(u => !terambil.includes(u.name));

    if (unggulanTersisa.length === 0 || underdogTersisa.length === 0) {
        return res.json({ error: 'Semua negara sudah diambil!' });
    }

    const unggulanL = unggulanTersisa.filter(u => u.bracket === 'L');
    const unggulanR = unggulanTersisa.filter(u => u.bracket === 'R');
    const underdogL = underdogTersisa.filter(u => u.bracket === 'L');
    const underdogR = underdogTersisa.filter(u => u.bracket === 'R');

    function acak(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    acak(unggulanL);
    acak(unggulanR);
    acak(underdogL);
    acak(underdogR);

    const pilih = Math.random() < 0.5 ? 'L' : 'R';
    let negaraUnggulan = pilih === 'L' ? unggulanL[0] || unggulanR[0] : unggulanR[0] || unggulanL[0];
    if (!negaraUnggulan) return res.json({ error: 'Tidak ada unggulan tersisa!' });

    let negaraUnderdog;
    if (negaraUnggulan.bracket === 'L') {
        negaraUnderdog = underdogR[0] || underdogL[0];
    } else {
        negaraUnderdog = underdogL[0] || underdogR[0];
    }
    if (!negaraUnderdog) return res.json({ error: 'Tidak ada underdog tersisa!' });

    hasil[user] = {
        unggulan: negaraUnggulan,
        underdog: negaraUnderdog,
        statusUnggulan: 'alive',
        statusUnderdog: 'alive'
    };

    tulisData('hasil.json', hasil);
    updateBracket(hasil);
    res.json({ success: true, data: hasil[user] });
});

// Dashboard
app.get('/dashboard', (req, res) => {
    if (!req.session.user || req.session.user !== 'Alfin') return res.redirect('/');
    const hasil = bacaData('hasil.json');
    const peserta = bacaData('peserta.json');
    const daftar = peserta.map(nama => ({
        nama: nama,
        data: hasil[nama] || null,
        sudahGacha: !!hasil[nama]
    }));
    res.render('dashboard', { daftar, user: req.session.user });
});

// Eliminasi
app.post('/eliminasi', (req, res) => {
    if (!req.session.user || req.session.user !== 'Alfin') {
        return res.status(403).json({ error: 'Hanya Alfin!' });
    }
    const { nama, tipe } = req.body;
    const hasil = bacaData('hasil.json');
    if (!hasil[nama]) return res.json({ error: 'Peserta belum gacha!' });
    const keyStatus = `status${tipe.charAt(0).toUpperCase() + tipe.slice(1)}`;
    hasil[nama][keyStatus] = 'eliminasi';
    tulisData('hasil.json', hasil);
    updateBracket(hasil);
    res.json({ success: true });
});

// Reset
app.post('/reset', (req, res) => {
    if (!req.session.user || req.session.user !== 'Alfin') {
        return res.status(403).json({ error: 'Hanya Alfin!' });
    }
    tulisData('hasil.json', {});
    const bracket = bacaData('bracket.json');
    for (let round in bracket.rounds) {
        bracket.rounds[round].forEach(m => {
            m.winner = null;
            if (round !== '16') {
                m.team1 = null;
                m.team2 = null;
            }
        });
    }
    tulisData('bracket.json', bracket);
    res.json({ success: true });
});

// Logout
app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});

// ================================================================
// 6. JALANKAN SERVER
// ================================================================
app.listen(PORT, () => {
    console.log(`🚀 Server jalan di http://localhost:${PORT}`);
});