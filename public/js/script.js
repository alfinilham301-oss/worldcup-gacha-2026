document.addEventListener('DOMContentLoaded', function() {
    const btnGacha = document.getElementById('btnGacha');
    const userData = document.getElementById('userData');
    const user = userData?.dataset.user;
    const dataUser = userData?.dataset.data ? JSON.parse(userData.dataset.data) : null;

    if (btnGacha) {
        btnGacha.addEventListener('click', async function() {
            if (dataUser) {
                alert('Kamu sudah gacha!');
                return;
            }

            const icon = this.querySelector('.btn-icon');
            const text = this.querySelector('.btn-text');

            this.disabled = true;
            if (icon) icon.classList.add('spinning');
            if (text) text.textContent = 'Memproses...';

            await new Promise(resolve => setTimeout(resolve, 3000));

            const response = await fetch('/gacha', { method: 'POST' });
            const result = await response.json();

            if (icon) icon.classList.remove('spinning');
            this.disabled = false;
            if (text) text.textContent = 'GACHA!';

            if (result.success) {
                location.reload();
            } else {
                alert(result.error || 'Gagal gacha!');
            }
        });
    }

    document.addEventListener('click', async function(e) {
        const btn = e.target.closest('.btn-eliminasi');
        if (!btn) return;

        const nama = btn.dataset.nama;
        const tipe = btn.dataset.tipe;

        if (!confirm(`Yakin tim ${tipe} milik ${nama} sudah KALAH?`)) return;

        const response = await fetch('/eliminasi', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nama, tipe })
        });

        const result = await response.json();
        if (result.success) {
            location.reload();
        } else {
            alert(result.error || 'Gagal eliminasi!');
        }
    });

    window.resetAll = async function() {
        if (!confirm('Hapus SEMUA data gacha? Ini akan mereset semuanya!')) return;
        const response = await fetch('/reset', { method: 'POST' });
        const result = await response.json();
        if (result.success) location.reload();
        else alert(result.error || 'Gagal reset!');
    };
});