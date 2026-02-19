function calculateSubnet() {
    const result = document.getElementById("result");
    result.innerHTML = "";

    const input = document.getElementById("network").value.trim();
    const subnetInput = document.getElementById("subnets").value.trim();

    // Vérification format CIDR
    if (!input.includes("/")) {
        result.innerHTML = "<div class='error'>Format obligatoire : 192.168.1.0/24</div>";
        return;
    }

    const parts = input.split("/");
    if (parts.length !== 2) {
        result.innerHTML = "<div class='error'>Format CIDR invalide.</div>";
        return;
    }

    const ip = parts[0];
    const basePrefix = parseInt(parts[1]);

    // Vérification IP
    const ipParts = ip.split(".");
    if (ipParts.length !== 4 || ipParts.some(p => isNaN(p) || p < 0 || p > 255)) {
        result.innerHTML = "<div class='error'>Adresse IP invalide.</div>";
        return;
    }

    // Vérification prefix
    if (isNaN(basePrefix) || basePrefix < 0 || basePrefix > 32) {
        result.innerHTML = "<div class='error'>Masque CIDR invalide (0-32).</div>";
        return;
    }

    // Vérification nombre de sous-réseaux
    const subnets = parseInt(subnetInput);
    if (isNaN(subnets) || subnets <= 0) {
        result.innerHTML = "<div class='error'>Nombre de sous-réseaux invalide.</div>";
        return;
    }

    // Calcul bits nécessaires et nouveau prefix
    const bitsNeeded = Math.ceil(Math.log2(subnets));
    const newPrefix = basePrefix + bitsNeeded;

    if (newPrefix > 32) {
        result.innerHTML = "<div class='error'>Impossible : dépassement du /32.</div>";
        return;
    }

    const totalSubnets = Math.pow(2, bitsNeeded);
    const hostsPerSubnet = Math.pow(2, 32 - newPrefix) - 2;

    // Conversion IP <-> int
    function ipToInt(ip) {
        return ip.split('.').reduce((acc, oct) => (acc << 8) + parseInt(oct), 0) >>> 0;
    }

    function intToIp(int) {
        return [
            (int >>> 24) & 255,
            (int >>> 16) & 255,
            (int >>> 8) & 255,
            int & 255
        ].join('.');
    }

    const baseInt = ipToInt(ip);
    const subnetSize = Math.pow(2, 32 - newPrefix);

    // Affichage info générale
    let output = `
        <div class="info">
            <p><strong>Réseau de base :</strong> ${ip}/${basePrefix}</p>
            <p><strong>Nouveau prefix :</strong> /${newPrefix}</p>
            <p><strong>Bits ajoutés :</strong> ${bitsNeeded}</p>
            <p><strong>Sous-réseaux possibles :</strong> ${totalSubnets}</p>
            <p><strong>Hôtes par sous-réseau :</strong> ${hostsPerSubnet}</p>
        </div>
        <table>
            <tr>
                <th>Réseau</th>
                <th>1ère IP</th>
                <th>Dernière IP</th>
                <th>Broadcast</th>
            </tr>
    `;

    for (let i = 0; i < subnets; i++) {
        const subnetBase = baseInt + i * subnetSize;
        const firstIp = subnetBase + 1;
        const lastIp = subnetBase + subnetSize - 2;
        const broadcast = subnetBase + subnetSize - 1;

        output += `
            <tr>
                <td>${intToIp(subnetBase)}</td>
                <td>${intToIp(firstIp)}</td>
                <td>${intToIp(lastIp)}</td>
                <td>${intToIp(broadcast)}</td>
            </tr>
        `;
    }

    output += "</table>";
    result.innerHTML = output;
}
