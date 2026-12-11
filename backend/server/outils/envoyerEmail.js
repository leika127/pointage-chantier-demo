// Envoie un e-mail avec l'API de Brevo.
// Sur ton PC (sans BREVO_API_KEY dans le .env) : rien n'est envoyé,
// le message s'affiche dans le terminal du backend.
const envoyerEmail = async ({ destinataire, sujet, texte }) => {
  if (process.env.BREVO_API_KEY === undefined) {
    console.log(`[E-mail NON envoyé (développement)]
À : ${destinataire}
Sujet : ${sujet}
${texte}`);
    return;
  }

  const reponse = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': process.env.BREVO_API_KEY,
      'Content-Type': 'application/json',
      accept: 'application/json',
    },
    body: JSON.stringify({
      sender: {
        name: 'Pointage chantier',
        email: process.env.EMAIL_EXPEDITEUR,
      },
      to: [{ email: destinataire }],
      subject: sujet,
      textContent: texte,
    }),
  });

  if (reponse.ok === false) {
    throw new Error(`Brevo a refusé l'e-mail (code ${reponse.status}).`);
  }
};

export default envoyerEmail;
