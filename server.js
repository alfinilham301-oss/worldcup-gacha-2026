const express = require('express');
const session = require('express-session');
const fs = require('fs');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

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

// ===== FUNGSI BACA/TULIS DATA =====
function bacaData(file) {
    try {
        const data = fs.readFileSync(path.join(__dirname, 'data', file), 'utf8');
        return JSON.parse(data);
    } catch (err) {
        return {};
    }
}

function tulisData(file, data) {
    fs.writeFileSync(path.join(__dirname, 'data', file), JSON.stringify(data, null, 2));
}

// ===== FLAG MAP =====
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

// ===== FUNGSI GET STATUS ICON =====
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

// ===== FUNGSI AMBIL NEGARA YANG SUDAH DIAMBIL =====
function getNegaraTerambil(hasil) {
    const terambil = [];
    for (let nama in hasil) {
        const data = hasil[nama];
        if (data.unggulan) terambil.push(data.unggulan.name);
        if (data.underdog) terambil.push(data.underdog.name);
    }
    return terambil;
}

// ===== UPDATE BRACKET =====
function updateBracket(hasil) {
    const bracket = bacaData('bracket.json');
    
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

// ===== ROUTES =====

app.get('/', (req, res) => {
    if (req.session.user) return res.redirect('/gacha');
    res.render('login', { error: null });
});

app.post('/login', (req, res) => {
    const nama = req.body.nama.trim();
    const peserta = bacaData('peserta.json');
    if (!nama) return res.render('login', { error: 'Nama tidak boleh kosong!' });
    if (!peserta.includes(nama)) return res.render('login', { error: 'Nama tidak terdaftar!' });
    req.session.user = nama;
    res.redirect('/gacha');
});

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

// ===== PROSES GACHA (DENGAN POOL NEGARA - TANPA DUPLIKASI) =====
app.post('/gacha', (req, res) => {
    if (!req.session.user) return res.status(401).json({ error: 'Login dulu!' });
    const user = req.session.user;
    const hasil = bacaData('hasil.json');
    if (hasil[user]) return res.json({ error: 'Sudah gacha!' });

    const countries = bacaData('countries.json');
    const semuaUnggulan = countries.unggulan || [];
    const semuaUnderdog = countries.underdog || [];

    // Dapatkan daftar negara yang sudah diambil oleh peserta lain
    const terambil = getNegaraTerambil(hasil);

    // Filter negara yang belum diambil
    const unggulanTersisa = semuaUnggulan.filter(u => !terambil.includes(u.name));
    const underdogTersisa = semuaUnderdog.filter(u => !terambil.includes(u.name));

    if (unggulanTersisa.length === 0 || underdogTersisa.length === 0) {
        return res.json({ error: 'Semua negara sudah diambil!' });
    }

    // Pisahkan berdasarkan bracket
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

    // Pilih unggulan (acak L atau R)
    const pilih = Math.random() < 0.5 ? 'L' : 'R';
    let negaraUnggulan = pilih === 'L' ? unggulanL[0] || unggulanR[0] : unggulanR[0] || unggulanL[0];
    
    if (!negaraUnggulan) {
        return res.json({ error: 'Tidak ada unggulan tersisa!' });
    }

    // Pilih underdog dengan bracket kebalikan
    let negaraUnderdog;
    if (negaraUnggulan.bracket === 'L') {
        negaraUnderdog = underdogR[0] || underdogL[0];
    } else {
        negaraUnderdog = underdogL[0] || underdogR[0];
    }

    if (!negaraUnderdog) {
        return res.json({ error: 'Tidak ada underdog tersisa!' });
    }

    // Simpan hasil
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

app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});

app.listen(port, () => {
    console.log(`🚀 Server jalan di http://localhost:${port}`);
});