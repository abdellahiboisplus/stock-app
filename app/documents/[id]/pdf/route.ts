import { NextResponse } from 'next/server'
import { getDocument } from '@/lib/actions/documents'

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const doc = await getDocument(params.id)
  if (!doc) return NextResponse.json({ error: 'Document introuvable' }, { status: 404 })
  if (doc.status !== 'validated') return NextResponse.json({ error: 'Document non valide' }, { status: 400 })

  const date = new Date(doc.created_at).toLocaleDateString('fr-FR')
  const totalQty = doc.items.reduce((sum, item) => sum + item.quantity, 0)
  const typeLabel = doc.type === 'IN' ? "Bon d'Entree" : 'Bon de Sortie'
  const color = doc.type === 'IN' ? '#059669' : '#d97706'

  const rows = doc.items.map((item, i) =>
    '<tr>' +
    '<td style="padding:4px 6px;border-bottom:1px solid #e5e5e5;text-align:center;font-size:11px;">' + (i + 1) + '</td>' +
    '<td style="padding:4px 6px;border-bottom:1px solid #e5e5e5;font-size:11px;">' + item.article.name + '</td>' +
    '<td style="padding:4px 6px;border-bottom:1px solid #e5e5e5;font-size:11px;">' + (item.article.code || '--') + '</td>' +
    '<td style="padding:4px 6px;border-bottom:1px solid #e5e5e5;text-align:center;font-size:11px;">' + (item.article.unit || '--') + '</td>' +
    '<td style="padding:4px 6px;border-bottom:1px solid #e5e5e5;text-align:right;font-weight:600;font-size:11px;">' + item.quantity + '</td>' +
    '</tr>'
  ).join('')

  const notes = doc.notes ? '<p style="font-size:10px;color:#666;margin:6px 0 0;">Notes: ' + doc.notes + '</p>' : ''

  const html = '<!DOCTYPE html>' +
    '<html lang="fr">' +
    '<head><meta charset="utf-8"/>' +
    '<title>' + typeLabel + ' - ' + doc.number + '</title>' +
    '<style>' +
    '@page{size:A5 portrait;margin:8mm;}' +
    '@media print{.no-print{display:none;}body{margin:0;}}' +
    'body{font-family:system-ui,-apple-system,sans-serif;color:#171717;max-width:148mm;margin:0 auto;padding:10px;font-size:11px;}' +
    '.btn{position:fixed;top:10px;right:10px;padding:8px 16px;background:#171717;color:white;border:none;border-radius:6px;cursor:pointer;font-size:12px;}' +
    '.btn:hover{background:#404040;}' +
    '</style></head>' +
    '<body>' +
    '<button class="btn no-print" onclick="window.print()">Imprimer</button>' +
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;padding-bottom:8px;border-bottom:2px solid ' + color + ';">' +
    '<div><strong style="font-size:14px;">StockPro</strong><br/><span style="font-size:9px;color:#999;">Gestion de Stock</span></div>' +
    '<div style="text-align:right;"><strong style="font-size:13px;color:' + color + ';">' + typeLabel + '</strong><br/><strong style="font-size:14px;">' + doc.number + '</strong></div>' +
    '</div>' +
    '<div style="display:flex;justify-content:space-between;margin-bottom:10px;padding:6px 8px;background:#fafafa;border-radius:4px;font-size:10px;">' +
    '<div><span style="color:#999;">Date</span><br/><strong>' + date + '</strong></div>' +
    '<div><span style="color:#999;">Entrepot</span><br/><strong>' + doc.warehouse.name + '</strong></div>' +
    '<div><span style="color:#999;">Statut</span><br/><strong style="color:' + color + ';">Valide</strong></div>' +
    '</div>' +
    notes +
    '<table style="width:100%;border-collapse:collapse;margin:8px 0;">' +
    '<thead><tr style="background:#f5f5f5;">' +
    '<th style="padding:5px 6px;text-align:center;font-weight:600;border-bottom:1.5px solid #d4d4d4;font-size:10px;width:25px;">#</th>' +
    '<th style="padding:5px 6px;text-align:left;font-weight:600;border-bottom:1.5px solid #d4d4d4;font-size:10px;">Article</th>' +
    '<th style="padding:5px 6px;text-align:left;font-weight:600;border-bottom:1.5px solid #d4d4d4;font-size:10px;">Code</th>' +
    '<th style="padding:5px 6px;text-align:center;font-weight:600;border-bottom:1.5px solid #d4d4d4;font-size:10px;">Unite</th>' +
    '<th style="padding:5px 6px;text-align:right;font-weight:600;border-bottom:1.5px solid #d4d4d4;font-size:10px;">Qte</th>' +
    '</tr></thead>' +
    '<tbody>' + rows + '</tbody>' +
    '<tfoot><tr style="background:#f5f5f5;">' +
    '<td colspan="4" style="padding:5px 6px;text-align:right;font-weight:700;border-top:1.5px solid #d4d4d4;font-size:11px;">Total</td>' +
    '<td style="padding:5px 6px;text-align:right;font-weight:700;border-top:1.5px solid #d4d4d4;font-size:13px;">' + totalQty + '</td>' +
    '</tr></tfoot>' +
    '</table>' +
    '<div style="display:flex;justify-content:space-between;margin-top:30px;font-size:10px;">' +
    '<div style="text-align:center;"><p style="color:#999;margin:0 0 25px;">Responsable magasin</p><div style="width:120px;border-top:1px solid #d4d4d4;margin:0 auto;"></div></div>' +
    '<div style="text-align:center;"><p style="color:#999;margin:0 0 25px;">Signature et cachet</p><div style="width:120px;border-top:1px solid #d4d4d4;margin:0 auto;"></div></div>' +
    '</div>' +
    '</body></html>'

  return new NextResponse(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}