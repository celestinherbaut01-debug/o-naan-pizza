import PDFDocument from "pdfkit";

function euros(cents) {
  return (Number(cents || 0) / 100).toFixed(2).replace(".", ",") + " EUR";
}

function optionLines(config = {}) {
  const lines = [];
  if (config.size?.name) lines.push(`Taille: ${config.size.name}`);
  if (config.meats?.length) lines.push(`Viandes: ${config.meats.join(", ")}`);
  if (config.sauce) lines.push(`Sauce: ${config.sauce}`);
  if (config.extras?.length) lines.push(`Supplements: ${config.extras.map((item) => item.name).join(", ")}`);
  if (config.drink) lines.push(`Boisson: ${config.drink}`);
  return lines;
}

async function createTicketPdf(order) {
  const itemHeight = (order.items || []).reduce((height, item) => {
    return height + 36 + optionLines(item.config).length * 15;
  }, 0);
  const height = Math.max(420, 300 + itemHeight);
  const width = Number(process.env.PRINTNODE_PAPER_WIDTH_MM || 80) * 2.83465;

  const doc = new PDFDocument({
    size: [width, height],
    margin: 12,
    info: { Title: `Commande ${order.orderNumber}` }
  });

  const chunks = [];
  const done = new Promise((resolve, reject) => {
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  doc.font("Helvetica-Bold").fontSize(15).text("O'NAAN PIZZA", { align: "center" });
  doc.font("Helvetica").fontSize(8).text("21 bis place de la Liberation - Merville", { align: "center" });
  doc.moveDown(0.5);
  doc.moveTo(12, doc.y).lineTo(width - 12, doc.y).stroke();
  doc.moveDown(0.6);

  doc.font("Helvetica-Bold").fontSize(14).text(order.orderNumber, { align: "center" });
  doc.fontSize(11).text(String(order.customer?.mode || "Commande").toUpperCase(), { align: "center" });
  doc.moveDown(0.6);

  doc.font("Helvetica-Bold").fontSize(9).text(order.customer?.name || "");
  doc.font("Helvetica").fontSize(8).text(order.customer?.phone || "");
  if (order.customer?.address) doc.text(order.customer.address);
  if (order.customer?.requestedTime) doc.text(`Heure: ${order.customer.requestedTime}`);
  if (order.customer?.note) {
    doc.moveDown(0.3);
    doc.font("Helvetica-Bold").text(`NOTE: ${order.customer.note}`);
  }

  doc.moveDown(0.5);
  doc.moveTo(12, doc.y).lineTo(width - 12, doc.y).stroke();
  doc.moveDown(0.5);

  for (const item of order.items || []) {
    doc.font("Helvetica-Bold").fontSize(9).text(`${item.quantity} x ${item.name}`);
    doc.font("Helvetica").fontSize(7.5);
    for (const line of optionLines(item.config)) doc.text(`- ${line}`);
    doc.text(euros(item.totalCents), { align: "right" });
    doc.moveDown(0.45);
  }

  doc.moveTo(12, doc.y).lineTo(width - 12, doc.y).stroke();
  doc.moveDown(0.6);
  doc.font("Helvetica-Bold").fontSize(12).text(`TOTAL: ${euros(order.totalCents)}`, { align: "right" });
  doc.moveDown(1);
  doc.font("Helvetica").fontSize(8).text("PAIEMENT STRIPE CONFIRME", { align: "center" });
  doc.text(new Date(order.createdAt).toLocaleString("fr-FR"), { align: "center" });
  doc.end();

  return done;
}

export async function printOrder(order, { force = false } = {}) {
  const enabled = process.env.PRINTNODE_ENABLED === "true";
  if (!enabled && !force) return { skipped: true, reason: "PRINTNODE_ENABLED n’est pas activé." };

  const apiKey = process.env.PRINTNODE_API_KEY;
  const printerId = Number(process.env.PRINTNODE_PRINTER_ID);
  if (!apiKey || !Number.isFinite(printerId)) {
    throw new Error("PRINTNODE_API_KEY ou PRINTNODE_PRINTER_ID manquant.");
  }

  const pdf = await createTicketPdf(order);
  const auth = Buffer.from(`${apiKey}:`).toString("base64");

  const response = await fetch("https://api.printnode.com/printjobs", {
    method: "POST",
    headers: {
      "Authorization": `Basic ${auth}`,
      "Content-Type": "application/json",
      "X-Idempotency-Key": `onaan-${order.id}-${force ? Date.now() : "auto"}`
    },
    body: JSON.stringify({
      printerId,
      title: `O'Naan ${order.orderNumber}`,
      contentType: "pdf_base64",
      content: pdf.toString("base64"),
      source: "O'Naan Pizza Netlify",
      expireAfter: 600
    })
  });

  const body = await response.text();
  if (!response.ok) {
    throw new Error(`PrintNode ${response.status}: ${body.slice(0, 300)}`);
  }

  return { skipped: false, printJobId: body };
}
