'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../../../lib/supabaseClient';
import { getShopAuthHeaders } from '../../../lib/shopConfig';
import { shopSettings } from '../../../lib/demoData';
import { Mail, DollarSign, Printer, Download, CheckCircle, X, ArrowLeft, RefreshCw, FileText, Wrench, Package, Send, Paperclip, RotateCcw, Edit, ExternalLink } from 'lucide-react';
import styles from '../invoices.module.css';

export default function InvoiceDetail() {
  const params = useParams();
  const invoiceId = params.id;
  
  const [shop, setShop] = useState({
    companyName: '',
    ownerName: '',
    address: '',
    phone: '',
    email: '',
    website: '',
    taxNumber: ''
  });

  const [invoice, setInvoice] = useState(null);
  const [customer, setCustomer] = useState(null);
  const [workOrder, setWorkOrder] = useState(null);
  const [unit, setUnit] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState(null);

  // Authoritative Line Items and Financial Breakdown from Work Order
  const [breakdown, setBreakdown] = useState({
    labourLines: [],
    partsLines: [],
    jobSections: [],
    labourTotal: 0,
    partsTotal: 0,
    shopSupplies: 0,
    subtotal: 0,
    taxRate: 5,
    taxAmount: 0,
    total: 0
  });

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    amount: 0,
    method: 'Credit Card',
    date: new Date().toISOString().split('T')[0],
    reference: '',
    notes: ''
  });

  // Email Confirmation Modal State
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailForm, setEmailForm] = useState({
    to: '',
    ccShop: true,
    additionalCc: '',
    subject: '',
    message: ''
  });

  const [logoUrl, setLogoUrl] = useState(null);
  const [logoPreferences, setLogoPreferences] = useState({
    showLogoOnInvoices: true,
    logoAlignment: 'left',
    logoSize: 'medium'
  });

  // Diagnostic Report (The 3 C's: Fault, Cause, Correction) State
  const [report, setReport] = useState({
    fault: '',
    cause: '',
    correction: ''
  });
  const [showReportModal, setShowReportModal] = useState(false);
  const [savingReport, setSavingReport] = useState(false);
  const [reportForm, setReportForm] = useState({
    fault: '',
    cause: '',
    correction: ''
  });

  const formatPstLabel = (raw) => {
    const trimmed = String(raw || '').trim();
    if (!trimmed) return '';
    const stripped = trimmed.replace(/^(?:tax\s*\/\s*)?pst\s*#?\s*:?\s*/i, '').trim();
    return `PST # ${stripped || trimmed}`;
  };

  // Pure function to calculate exact financials from Work Order (Single Source of Truth)
  function computeFromWO(wo, cust, inv) {
    let labourLines = [];
    let partsLines = [];
    let jobSections = [];
    let labourTotal = 0;
    let partsTotal = 0;

    if (wo) {
      labourLines = (wo.labour || []).map(l => {
        const hours = parseFloat(l.hours) || 0;
        const rate = parseFloat(l.rate) || 0;
        return {
          description: l.description || 'Labour Service',
          technician: l.technician || wo.tech_name || 'Shop Tech',
          hours,
          rate,
          total: hours * rate,
          jobGroup: l.jobGroup || ''
        };
      });
      labourTotal = labourLines.reduce((sum, l) => sum + l.total, 0);

      partsLines = (wo.parts || []).map(p => {
        const qty = parseFloat(p.quantity || p.qty) || 0;
        const unitPrice = parseFloat(p.sellPrice || p.price || p.sell) || 0;
        return {
          partNumber: p.partNumber || p.part_number || '',
          description: p.description || 'Replacement Part',
          quantity: qty,
          unitPrice,
          total: qty * unitPrice,
          jobGroup: p.jobGroup || ''
        };
      });
      partsTotal = partsLines.reduce((sum, p) => sum + p.total, 0);

      // Group into Job Sections (Job 1: Labour + Parts, Job 2: Labour + Parts)
      const jobGroupOrder = [];
      const addGrp = (name) => {
        const trimmed = (name || '').trim();
        if (!trimmed) return;
        if (!jobGroupOrder.includes(trimmed)) jobGroupOrder.push(trimmed);
      };

      labourLines.forEach(l => addGrp(l.jobGroup));
      partsLines.forEach(p => addGrp(p.jobGroup));

      if (jobGroupOrder.length === 0) {
        jobSections = [{
          name: 'Job 1',
          labour: labourLines,
          parts: partsLines
        }];
      } else {
        jobSections = jobGroupOrder.map(gName => ({
          name: gName,
          labour: labourLines.filter(l => (l.jobGroup || '').trim().toLowerCase() === gName.toLowerCase()),
          parts: partsLines.filter(p => (p.jobGroup || '').trim().toLowerCase() === gName.toLowerCase())
        }));

        const unassignedLabour = labourLines.filter(l => !jobGroupOrder.some(g => g.toLowerCase() === (l.jobGroup || '').trim().toLowerCase()));
        const unassignedParts = partsLines.filter(p => !jobGroupOrder.some(g => g.toLowerCase() === (p.jobGroup || '').trim().toLowerCase()));
        if (unassignedLabour.length > 0 || unassignedParts.length > 0) {
          jobSections.push({
            name: 'General / Additional Services',
            labour: unassignedLabour,
            parts: unassignedParts
          });
        }
      }
    } else if (inv) {
      labourTotal = parseFloat(inv.labour_total) || 0;
      partsTotal = parseFloat(inv.parts_total) || 0;
      jobSections = [{
        name: 'Job 1',
        labour: labourLines,
        parts: partsLines
      }];
    }

    // Shop Supplies: 5% of (Labour + Parts), capped at $50.00
    const calculatedSupplies = (labourTotal + partsTotal > 0)
      ? Math.min((labourTotal + partsTotal) * 0.05, 50.00)
      : (parseFloat(inv?.shop_supplies) || 0);

    const subtotal = labourTotal + partsTotal + calculatedSupplies;

    // Tax calculation: Standard 5% GST (or 0 if customer is explicitly exempt)
    const isExempt = (cust?.tax_setting || '').toLowerCase() === 'exempt';
    const taxRate = isExempt ? 0 : 5;
    const taxAmount = isExempt ? 0 : (subtotal * 0.05);
    const total = subtotal + taxAmount;

    return {
      labourLines,
      partsLines,
      jobSections,
      labourTotal,
      partsTotal,
      shopSupplies: calculatedSupplies,
      subtotal,
      taxRate,
      taxAmount,
      total
    };
  }

  useEffect(() => {
    // 1. Instant check from localStorage
    if (typeof window !== 'undefined') {
      const localLogo = localStorage.getItem('shop_invoice_logo');
      const localPrefs = localStorage.getItem('shop_invoice_preferences');
      if (localLogo) setLogoUrl(localLogo);
      if (localPrefs) {
        try {
          setLogoPreferences(prev => ({ ...prev, ...JSON.parse(localPrefs) }));
        } catch (_) {}
      }
      // Drop the legacy global shop cache — it was previously shared across shops.
      try { localStorage.removeItem('shop_info'); } catch (_) {}
    }

    // 2. Cloud storage fetch
    async function fetchLogoAndShop() {
      try {
        const res = await fetch('/api/settings/logo');
        if (res.ok) {
          const data = await res.json();
          if (data.logoUrl) setLogoUrl(data.logoUrl);
          if (data.preferences) setLogoPreferences(prev => ({ ...prev, ...data.preferences }));
        }
      } catch (err) {
        console.warn('Could not fetch invoice logo:', err);
      }

      try {
        const shopRes = await fetch('/api/settings/shop', { headers: await getShopAuthHeaders() });
        if (shopRes.ok) {
          const sData = await shopRes.json();
          if (sData.shopInfo) {
            const s = sData.shopInfo;
            const fullAddr = [s.streetAddress, s.city, s.province, s.postalCode].filter(Boolean).join(', ');
            setShop({
              companyName: s.companyName || '',
              ownerName: s.ownerName || '',
              address: fullAddr || s.address || '',
              phone: s.phone || '',
              email: s.email || '',
              website: s.website || '',
              taxNumber: s.taxNumber || ''
            });
          }
        }
      } catch (err) {
        console.warn('Could not fetch shop info:', err);
      }
    }
    fetchLogoAndShop();
  }, []);

  useEffect(() => {
    async function fetchInvoiceDetails() {
      setIsLoading(true);
      try {
        // 1. Fetch Invoice
        const { data: invData, error: invError } = await supabase
          .from('invoices')
          .select('*')
          .eq('id', invoiceId)
          .single();

        if (invError) throw invError;

        // 2. Resolve and Fetch Linked Work Order (Single Source of Truth)
        const targetWoId = invData.work_order_id || (invoiceId.startsWith('INV-') ? `WO-${invoiceId.replace('INV-', '')}` : null);
        let loadedWo = null;
        if (targetWoId) {
          const { data: woData } = await supabase
            .from('work_orders')
            .select('*')
            .eq('id', targetWoId)
            .single();
          if (woData) loadedWo = woData;
        }

        // 3. Resolve and Fetch Customer
        const targetCustId = invData.customer_id || loadedWo?.customer_id;
        let loadedCustomer = null;
        if (targetCustId) {
          const { data: custData } = await supabase
            .from('customers')
            .select('*')
            .eq('id', targetCustId)
            .single();
            
          if (custData) {
            loadedCustomer = {
              ...custData,
              companyName: custData.company || custData.company_name,
              contactName: custData.contact || custData.contact_name
            };
          }
        }

        // 3b. Resolve and Fetch Linked Unit (for VIN & Kilometers)
        let loadedUnit = null;
        if (loadedWo?.unit_id) {
          const { data: unitData } = await supabase
            .from('units')
            .select('id, unit_number, vin, mileage, make, model, year')
            .eq('id', loadedWo.unit_id)
            .single();
          if (unitData) loadedUnit = unitData;
        }
        setUnit(loadedUnit);

        // 4. Compute Exact Financials & Line Items strictly from Work Order
        const comp = computeFromWO(loadedWo, loadedCustomer, invData);

        // 5. Extract Fault, Cause, and Correction (The 3 C's)
        let initialFault = invData.fault || invData.complaint || loadedWo?.complaint || '';
        let initialCause = invData.cause || loadedWo?.cause || '';
        let initialCorrection = invData.correction || loadedWo?.correction || '';

        // Check if report details were saved into invoice notes
        if (!initialFault && invData.notes && invData.notes.includes('[Diagnostic Report]')) {
          const mFault = invData.notes.match(/Fault:\s*([^|]+)/);
          const mCause = invData.notes.match(/Cause:\s*([^|]+)/);
          const mCorrection = invData.notes.match(/Correction:\s*(.+)/);
          if (mFault) initialFault = mFault[1].trim();
          if (mCause) initialCause = mCause[1].trim();
          if (mCorrection) initialCorrection = mCorrection[1].trim();
        }

        const repData = {
          fault: initialFault || (loadedWo?.unit_display ? `Scheduled maintenance and diagnostic inspection for ${loadedWo.unit_display}` : 'Diagnostic mechanical evaluation and service request.'),
          cause: initialCause || 'Component inspection, wear diagnostics, and system testing completed.',
          correction: initialCorrection || 'Repairs completed with certified replacement parts. System road tested.'
        };
        setReport(repData);
        setReportForm(repData);

        setWorkOrder(loadedWo);
        setCustomer(loadedCustomer);
        setBreakdown(comp);

        setInvoice({
          ...invData,
          issueDate: invData.issue_date,
          dueDate: invData.due_date,
          amount: comp.total,
          work_order_id: targetWoId || invData.work_order_id
        });
        
        setPaymentForm(prev => ({ ...prev, amount: comp.total }));

        // 6. Automatically keep draft invoice in Supabase synchronized with Work Order
        if (loadedWo && invData.status === 'draft') {
          await supabase.from('invoices').update({
            labour_total: comp.labourTotal,
            parts_total: comp.partsTotal,
            shop_supplies: comp.shopSupplies,
            tax_amount: comp.taxAmount,
            total: comp.total,
            work_order_id: loadedWo.id,
            customer_id: targetCustId || invData.customer_id
          }).eq('id', invoiceId);
        }
      } catch (err) {
        console.error("Error fetching invoice details:", err);
        setError(err.message || 'Failed to load invoice from Supabase.');
      } finally {
        setIsLoading(false);
      }
    }

    if (invoiceId) {
      fetchInvoiceDetails();
    }
  }, [invoiceId]);

  const handleSyncFromWO = async () => {
    if (!workOrder) {
      alert('No linked Work Order found for this invoice.');
      return;
    }
    setIsSyncing(true);
    try {
      const { data: freshWo, error: woErr } = await supabase
        .from('work_orders')
        .select('*')
        .eq('id', workOrder.id)
        .single();

      if (woErr) throw woErr;

      const comp = computeFromWO(freshWo, customer, invoice);
      setWorkOrder(freshWo);
      setBreakdown(comp);
      setInvoice(prev => ({ ...prev, amount: comp.total }));
      setPaymentForm(prev => ({ ...prev, amount: comp.total }));

      if (freshWo.complaint || freshWo.cause || freshWo.correction) {
        const repData = {
          fault: freshWo.complaint || report.fault,
          cause: freshWo.cause || report.cause,
          correction: freshWo.correction || report.correction
        };
        setReport(repData);
        setReportForm(repData);
      }

      await supabase.from('invoices').update({
        labour_total: comp.labourTotal,
        parts_total: comp.partsTotal,
        shop_supplies: comp.shopSupplies,
        tax_amount: comp.taxAmount,
        total: comp.total,
        work_order_id: freshWo.id
      }).eq('id', invoiceId);

      alert(`✅ Invoice synchronized with Work Order #${freshWo.id} line items!`);
    } catch (err) {
      alert(`Error syncing: ${err.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleInvoiceShopSuppliesChange = async (valStr) => {
    const parsed = parseFloat(valStr);
    const newSupplies = isNaN(parsed) ? 0 : Math.max(0, parsed);

    const subtotal = (breakdown.labourTotal || 0) + (breakdown.partsTotal || 0) + newSupplies;
    const isExempt = (customer?.tax_setting || '').toLowerCase() === 'exempt';
    const taxRate = isExempt ? 0 : 5;
    const taxAmount = isExempt ? 0 : (subtotal * 0.05);
    const total = subtotal + taxAmount;

    setBreakdown(prev => ({
      ...prev,
      shopSupplies: newSupplies,
      subtotal,
      taxAmount,
      total
    }));

    try {
      await supabase
        .from('invoices')
        .update({
          shop_supplies: newSupplies,
          tax_amount: taxAmount,
          total: total
        })
        .eq('id', invoiceId);
    } catch (_) {}
  };

  const handleSaveReport = async (e) => {
    e.preventDefault();
    setSavingReport(true);
    try {
      setReport({ ...reportForm });

      const noteStr = `[Diagnostic Report] Fault: ${reportForm.fault || 'N/A'} | Cause: ${reportForm.cause || 'N/A'} | Correction: ${reportForm.correction || 'N/A'}`;
      await supabase.from('invoices').update({
        notes: noteStr
      }).eq('id', invoiceId);

      const targetWoId = workOrder?.id || invoice?.work_order_id;
      if (targetWoId) {
        await supabase.from('work_orders').update({
          complaint: reportForm.fault,
          cause: reportForm.cause,
          correction: reportForm.correction
        }).eq('id', targetWoId);

        setWorkOrder(prev => prev ? ({
          ...prev,
          complaint: reportForm.fault,
          cause: reportForm.cause,
          correction: reportForm.correction
        }) : prev);
      }

      setShowReportModal(false);
      alert('✅ Service & Diagnostic Report (Fault, Cause, Correction) updated and synchronized!');
    } catch (err) {
      alert(`Error saving report: ${err.message}`);
    } finally {
      setSavingReport(false);
    }
  };

  const openEmailModal = () => {
    const custEmail = customer?.email || '';
    const custName = customer?.contact || customer?.contactName || customer?.company || customer?.companyName || 'Valued Customer';
    const totalFormatted = (breakdown?.total || invoice?.amount || 0).toFixed(2);
    const dueDateFormatted = new Date(invoice?.dueDate || invoice?.due_date || Date.now()).toLocaleDateString();
    const portalUrl = typeof window !== 'undefined' 
      ? `${window.location.origin}/portal/${workOrder?.id || invoice?.work_order_id || (invoiceId.startsWith('INV-') ? `WO-${invoiceId.replace('INV-', '')}` : invoiceId)}`
      : `https://www.fleetfinanceflow.com/portal/${invoiceId}`;

    const defaultMsg = `Hi ${custName},

Please find attached Invoice #${invoiceId} for the completed repair work on ${workOrder?.unit_display ? `${workOrder.unit_display}` : 'your fleet unit'}.

Invoice Summary:
• Invoice #: ${invoiceId}
• Work Order #: ${workOrder?.id || invoice?.work_order_id || 'N/A'}
• Total Amount: $${totalFormatted} CAD
• Due Date: ${dueDateFormatted}

You can view the full itemized invoice and pay online using our secure customer portal:
${portalUrl}

Thank you for choosing ${shop.companyName}!

${shop.companyName}
Phone: ${shop.phone}
Email: ${shop.email}
Address: ${shop.address}`;

    setEmailForm({
      to: custEmail,
      ccShop: true,
      additionalCc: '',
      subject: `Invoice #${invoiceId} from ${shop.companyName} ($${totalFormatted} CAD)`,
      message: defaultMsg
    });
    setShowEmailModal(true);
  };

  const handleSendEmail = async (e) => {
    e.preventDefault();
    if (!emailForm.to.trim()) {
      alert('Please enter a recipient email address.');
      return;
    }

    setSendingEmail(true);
    try {
      // 1. Call API to register and send dispatch
      const res = await fetch('/api/invoices/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invoiceId,
          to: emailForm.to.trim(),
          ccShop: emailForm.ccShop,
          shopEmail: shop.email,
          additionalCc: emailForm.additionalCc.trim(),
          subject: emailForm.subject,
          message: emailForm.message
        })
      });

      // 2. Update local state & Supabase
      setInvoice(prev => ({ ...prev, status: 'sent' }));
      await supabase.from('invoices').update({ status: 'sent' }).eq('id', invoiceId);

      setShowEmailModal(false);
      alert(`✅ Invoice #${invoiceId} emailed successfully to ${emailForm.to}${emailForm.ccShop ? ` (CC: ${shop.email})` : ''}!`);
    } catch (err) {
      alert(`Error sending invoice email: ${err.message}`);
    } finally {
      setSendingEmail(false);
    }
  };

  const handleUpdateInvoiceStatus = async (newStatus) => {
    const isPaid = newStatus === 'paid';
    const today = new Date().toISOString().split('T')[0];
    const previousStatus = invoice?.status;
    const previousPaidDate = invoice?.paid_date || invoice?.paidDate;

    // Optimistic update
    setInvoice(prev => ({
      ...prev,
      status: newStatus,
      paid_date: isPaid ? today : null,
      paidDate: isPaid ? today : null
    }));

    try {
      const { error: invErr } = await supabase
        .from('invoices')
        .update({
          status: newStatus,
          paid_date: isPaid ? today : null
        })
        .eq('id', invoiceId);

      if (invErr) throw invErr;

      if (invoice?.work_order_id) {
        const woStatus = isPaid ? 'paid' : (newStatus === 'sent' ? 'invoiced' : 'invoiced');
        await supabase
          .from('work_orders')
          .update({ status: woStatus })
          .eq('id', invoice.work_order_id);
      }

      alert(`✅ Invoice #${invoiceId} status updated to ${newStatus.toUpperCase()}`);
    } catch (err) {
      alert(`Error updating invoice status: ${err.message}`);
      setInvoice(prev => ({
        ...prev,
        status: previousStatus,
        paid_date: previousPaidDate,
        paidDate: previousPaidDate
      }));
    }
  };

  const handleQuickMarkPaid = () => handleUpdateInvoiceStatus('paid');

  const handleDownloadInvoicePdf = async () => {
    const loadScript = (src) => new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) return resolve();
      const s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });

    const loadImageForPdf = (src) => new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      if (!src.startsWith('data:')) {
        img.crossOrigin = 'anonymous';
      }
      const timeout = setTimeout(() => resolve(null), 5000);
      img.onload = () => {
        clearTimeout(timeout);
        try {
          const w = img.naturalWidth || img.width;
          const h = img.naturalHeight || img.height;
          if (!w || !h) return resolve(null);
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          resolve({
            dataUrl: canvas.toDataURL('image/png'),
            width: w,
            height: h
          });
        } catch {
          resolve(null);
        }
      };
      img.onerror = () => {
        clearTimeout(timeout);
        resolve(null);
      };
      img.src = src;
    });

    try {
      const shouldShowLogo = Boolean(logoUrl && logoPreferences?.showLogoOnInvoices !== false);
      const [, logoData] = await Promise.all([
        loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'),
        shouldShowLogo ? loadImageForPdf(logoUrl) : Promise.resolve(null)
      ]);
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({
        orientation: 'p',
        unit: 'pt',
        format: 'a4',
        compress: true
      });

      const PW = 595.28;
      const PH = 841.89;
      const ML = 38;
      const MR = 38;
      const CW = PW - ML - MR; // 519.28 pt

      // Clean, executive grayscale & slate palette (sharp, high-contrast, zero tacky colors)
      const C = {
        title:      [15, 23, 42],    // Slate 900
        body:       [51, 65, 85],    // Slate 700
        muted:      [100, 116, 139], // Slate 500
        lightText:  [148, 163, 184], // Slate 400
        darkBorder: [71, 85, 105],   // Slate 600
        border:     [203, 213, 225], // Slate 300
        lightBorder:[226, 232, 240], // Slate 200
        fillHeader: [241, 245, 249], // Slate 100
        fillCard:   [248, 250, 252], // Slate 50
        stripe:     [250, 250, 251], // Subtle off-white
        white:      [255, 255, 255]
      };

      const setFill   = (c) => pdf.setFillColor(c[0], c[1], c[2]);
      const setStroke = (c) => pdf.setDrawColor(c[0], c[1], c[2]);
      const setCol    = (c) => pdf.setTextColor(c[0], c[1], c[2]);

      const drawRect = (x, y, w, h, fillCol = null, strokeCol = null, lineWidth = 0.5) => {
        if (fillCol) {
          setFill(fillCol);
          if (strokeCol) {
            setStroke(strokeCol);
            pdf.setLineWidth(lineWidth);
            pdf.rect(x, y, w, h, 'FD');
          } else {
            pdf.rect(x, y, w, h, 'F');
          }
        } else if (strokeCol) {
          setStroke(strokeCol);
          pdf.setLineWidth(lineWidth);
          pdf.rect(x, y, w, h, 'S');
        }
      };

      const drawHLine = (x1, y, x2, strokeCol = C.border, lineWidth = 0.5) => {
        setStroke(strokeCol);
        pdf.setLineWidth(lineWidth);
        pdf.line(x1, y, x2, y);
      };

      const writeText = (str, x, y, opts = {}) => {
        const {
          size = 9,
          bold = false,
          italic = false,
          color = C.body,
          align = 'left',
          maxWidth = null
        } = opts;
        pdf.setFontSize(size);
        pdf.setFont('helvetica', bold ? 'bold' : (italic ? 'italic' : 'normal'));
        setCol(color);
        const textOptions = { align };
        if (maxWidth) textOptions.maxWidth = maxWidth;
        pdf.text(String(str ?? ''), x, y, textOptions);
      };

      const fmt = (num) => `$${(parseFloat(num) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      const dateFmt = (d) => {
        if (!d) return new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
        try {
          return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
        } catch {
          return String(d);
        }
      };

      let y = 36;

      // ─── 1. TOP HEADER ──────────────────────────────────────────
      const rightX = PW - MR;
      let infoX = ML;
      let headerHeight = 86;

      if (logoData) {
        const sizePref = logoPreferences?.logoSize || 'medium';
        const maxLogoH = sizePref === 'small' ? 42 : sizePref === 'large' ? 72 : 56;
        const maxLogoW = sizePref === 'small' ? 90 : sizePref === 'large' ? 140 : 115;
        const scale = Math.min(maxLogoW / logoData.width, maxLogoH / logoData.height);
        const logoW = logoData.width * scale;
        const logoH = logoData.height * scale;
        const logoY = y + Math.max(4, (68 - logoH) / 2);
        pdf.addImage(logoData.dataUrl, 'PNG', ML, logoY, logoW, logoH);
        infoX = ML + logoW + 12;
        headerHeight = Math.max(86, logoH + 18);
      }

      const infoMaxW = Math.max(160, rightX - 150 - infoX);
      const shopName = (shop?.companyName || '').toUpperCase();
      writeText(shopName, infoX, y + 14, { size: 15, bold: true, color: C.title, maxWidth: infoMaxW });
      writeText('COMMERCIAL FLEET MAINTENANCE & REPAIR SERVICES', infoX, y + 26, { size: 7, bold: true, color: C.muted, maxWidth: infoMaxW });
      writeText(shop?.address || '', infoX, y + 38, { size: 8, color: C.body, maxWidth: infoMaxW });
      writeText(`Tel: ${shop?.phone || ''}  •  Email: ${shop?.email || ''}`, infoX, y + 49, { size: 8, color: C.body, maxWidth: infoMaxW });
      if (shop?.taxNumber) {
        writeText(shop.taxNumber, infoX, y + 60, { size: 8, bold: true, color: C.body, maxWidth: infoMaxW });
      }

      // Right: INVOICE Title & Metadata
      writeText('INVOICE', rightX, y + 16, { size: 22, bold: true, color: C.title, align: 'right' });
      writeText(`Invoice #: ${invoice?.id || '—'}`, rightX, y + 31, { size: 10, bold: true, color: C.title, align: 'right' });

      // Status Badge
      const statusStr = (invoice?.status || 'draft').toUpperCase();
      const badgeW = 70;
      const badgeH = 16;
      const badgeX = rightX - badgeW;
      const badgeY = y + 38;
      drawRect(badgeX, badgeY, badgeW, badgeH, C.fillHeader, C.darkBorder, 0.75);
      writeText(statusStr, badgeX + (badgeW / 2), badgeY + 11, { size: 7.5, bold: true, color: C.title, align: 'center' });

      // Dates line under badge
      writeText(`Issue Date: ${dateFmt(invoice?.issueDate)}`, rightX, y + 66, { size: 8, color: C.body, align: 'right' });
      writeText(`Due Date: ${dateFmt(invoice?.dueDate)}`, rightX, y + 77, { size: 8, bold: true, color: C.title, align: 'right' });

      y += headerHeight;
      drawHLine(ML, y, rightX, C.darkBorder, 1.25);
      y += 10;

      // ─── 2. BILL TO & VEHICLE / JOB REFERENCE CARDS ─────────────
      const cardGap = 12;
      const cardW = (CW - cardGap) / 2;
      const cardH = 92;
      const cardHeaderH = 18;

      // Left Card: BILL TO
      const card1X = ML;
      drawRect(card1X, y, cardW, cardH, C.white, C.border, 0.75);
      drawRect(card1X, y, cardW, cardHeaderH, C.fillHeader, C.border, 0.75);
      writeText('BILL TO / CUSTOMER', card1X + 8, y + 12, { size: 7.5, bold: true, color: C.title });

      const custName = customer?.company || customer?.companyName || workOrder?.customer_name || 'Valued Fleet Customer';
      let cy = y + cardHeaderH + 12;
      writeText(custName, card1X + 8, cy, { size: 9.5, bold: true, color: C.title, maxWidth: cardW - 16 });
      cy += 13;
      if (customer?.contact || customer?.contactName) {
        writeText(`Attn: ${customer.contact || customer.contactName}`, card1X + 8, cy, { size: 8, color: C.body, maxWidth: cardW - 16 });
        cy += 11;
      }
      if (customer?.address) {
        writeText(customer.address, card1X + 8, cy, { size: 8, color: C.body, maxWidth: cardW - 16 });
        cy += 11;
      }
      const custContact = [customer?.phone, customer?.email].filter(Boolean).join('  •  ');
      if (custContact) {
        writeText(custContact, card1X + 8, cy, { size: 8, color: C.muted, maxWidth: cardW - 16 });
        cy += 11;
      }
      if (customer?.tax_setting) {
        writeText(formatPstLabel(customer.tax_setting), card1X + 8, cy, { size: 8, color: C.body });
      }

      // Right Card: JOB / FLEET VEHICLE REFERENCE
      const card2X = ML + cardW + cardGap;
      drawRect(card2X, y, cardW, cardH, C.white, C.border, 0.75);
      drawRect(card2X, y, cardW, cardHeaderH, C.fillHeader, C.border, 0.75);
      writeText('FLEET & VEHICLE REFERENCE', card2X + 8, y + 12, { size: 7.5, bold: true, color: C.title });

      cy = y + cardHeaderH + 12;
      const woDisplay = workOrder?.id ? `Work Order #${workOrder.id}` : 'Direct Shop Invoice';
      writeText(woDisplay, card2X + 8, cy, { size: 9.5, bold: true, color: C.title });
      cy += 13;
      writeText(`Unit / Truck: ${workOrder?.unit_display || 'Commercial Fleet Unit'}`, card2X + 8, cy, { size: 8, bold: true, color: C.body });
      cy += 12;
      if (workOrder?.trailer) {
        writeText(`Trailer: ${workOrder.trailer}`, card2X + 8, cy, { size: 8, color: C.body });
        cy += 11;
      }
      const unitVin = unit?.vin || workOrder?.vin || '';
      const unitKm = unit?.mileage ?? workOrder?.mileage ?? workOrder?.kilometers ?? null;
      const kmDisplay = unitKm != null && unitKm !== '' ? `${Number(unitKm).toLocaleString()} km` : '—';
      writeText(`Kilometers: ${kmDisplay}`, card2X + 8, cy, { size: 8, color: C.body });
      cy += 11;
      writeText(`VIN: ${unitVin || '—'}`, card2X + 8, cy, { size: 8, color: C.body });
      cy += 11;
      if (invoice?.po_number || workOrder?.po_number) {
        writeText(`PO #: ${invoice?.po_number || workOrder?.po_number}`, card2X + 8, cy, { size: 8, bold: true, color: C.body });
      }

      y += cardH + 12;

      // ─── 4. LINE ITEMS TABLE (Grouped by Job Section) ───────────
      const colItemX = ML + 8;
      const colDescX = ML + 65;
      const colQtyX  = ML + 355;
      const colRateX = ML + 420;
      const colAmtX  = rightX - 8;

      const thHeight = 20;
      drawRect(ML, y, CW, thHeight, C.fillHeader, C.darkBorder, 0.75);
      writeText('ITEM', colItemX, y + 13, { size: 7.5, bold: true, color: C.title });
      writeText('DESCRIPTION', colDescX, y + 13, { size: 7.5, bold: true, color: C.title });
      writeText('QTY', colQtyX, y + 13, { size: 7.5, bold: true, color: C.title, align: 'right' });
      writeText('RATE', colRateX, y + 13, { size: 7.5, bold: true, color: C.title, align: 'right' });
      writeText('TOTAL', colAmtX, y + 13, { size: 7.5, bold: true, color: C.title, align: 'right' });
      y += thHeight;

      let rowIndex = 0;
      const drawLineRow = (itemLabel, desc, subtext, qtyStr, rateStr, amtStr, isItalicDesc = false) => {
        // Multi-page check
        if (y > PH - 160) {
          pdf.addPage();
          y = 36;
          writeText(`${shopName}  —  Invoice #${invoice?.id || ''} (Continued)`, ML, y + 10, { size: 8, bold: true, color: C.muted });
          drawHLine(ML, y + 16, rightX, C.border, 0.5);
          y += 24;

          drawRect(ML, y, CW, thHeight, C.fillHeader, C.darkBorder, 0.75);
          writeText('ITEM', colItemX, y + 13, { size: 7.5, bold: true, color: C.title });
          writeText('DESCRIPTION', colDescX, y + 13, { size: 7.5, bold: true, color: C.title });
          writeText('QTY', colQtyX, y + 13, { size: 7.5, bold: true, color: C.title, align: 'right' });
          writeText('RATE', colRateX, y + 13, { size: 7.5, bold: true, color: C.title, align: 'right' });
          writeText('TOTAL', colAmtX, y + 13, { size: 7.5, bold: true, color: C.title, align: 'right' });
          y += thHeight;
        }

        const rowHeight = subtext ? 28 : 20;
        const rowBg = (rowIndex % 2 === 0) ? C.white : C.stripe;
        drawRect(ML, y, CW, rowHeight, rowBg, null);
        drawHLine(ML, y + rowHeight, rightX, C.lightBorder, 0.5);

        writeText(itemLabel, colItemX, y + 12, { size: 8, bold: true, color: C.title });
        writeText(desc, colDescX, y + 12, { size: 8.5, bold: !isItalicDesc, italic: isItalicDesc, color: C.title, maxWidth: colQtyX - colDescX - 16 });
        if (subtext) {
          writeText(subtext, colDescX, y + 23, { size: 7.5, italic: true, color: C.muted, maxWidth: colQtyX - colDescX - 16 });
        }

        writeText(qtyStr, colQtyX, y + 12, { size: 8.5, color: C.body, align: 'right' });
        writeText(rateStr, colRateX, y + 12, { size: 8.5, color: C.body, align: 'right' });
        writeText(amtStr, colAmtX, y + 12, { size: 8.5, bold: true, color: C.title, align: 'right' });

        y += rowHeight;
        rowIndex++;
      };

      const drawJobHeader = (secTitle) => {
        if (y > PH - 160) {
          pdf.addPage();
          y = 36;
          writeText(`${shopName}  —  Invoice #${invoice?.id || ''} (Continued)`, ML, y + 10, { size: 8, bold: true, color: C.muted });
          drawHLine(ML, y + 16, rightX, C.border, 0.5);
          y += 24;

          drawRect(ML, y, CW, thHeight, C.fillHeader, C.darkBorder, 0.75);
          writeText('ITEM', colItemX, y + 13, { size: 7.5, bold: true, color: C.title });
          writeText('DESCRIPTION', colDescX, y + 13, { size: 7.5, bold: true, color: C.title });
          writeText('QTY', colQtyX, y + 13, { size: 7.5, bold: true, color: C.title, align: 'right' });
          writeText('RATE', colRateX, y + 13, { size: 7.5, bold: true, color: C.title, align: 'right' });
          writeText('TOTAL', colAmtX, y + 13, { size: 7.5, bold: true, color: C.title, align: 'right' });
          y += thHeight;
        }

        const secH = 18;
        drawRect(ML, y, CW, secH, [241, 245, 249], C.border, 0.5);
        writeText(secTitle.toUpperCase(), ML + 8, y + 12, { size: 8.5, bold: true, color: C.title });
        y += secH;
      };

      const drawJobSubtotal = (subtotalVal) => {
        const subH = 18;
        drawRect(ML, y, CW, subH, C.white, null);
        drawHLine(ML, y + subH, rightX, C.darkBorder, 0.75);
        writeText('Line items subtotal:', colRateX, y + 12, { size: 8, bold: true, color: C.body, align: 'right' });
        writeText(fmt(subtotalVal), colAmtX, y + 12, { size: 8.5, bold: true, color: C.title, align: 'right' });
        y += subH;
      };

      const sections = (breakdown.jobSections && breakdown.jobSections.length > 0)
        ? breakdown.jobSections
        : [{ name: 'Job 1', labour: breakdown.labourLines, parts: breakdown.partsLines }];

      sections.forEach((sec, sIdx) => {
        drawJobHeader(sec.name?.toUpperCase().startsWith('JOB') ? sec.name : `JOB ${sIdx + 1}: ${sec.name || `Job ${sIdx + 1}`}`);

        let secTotal = 0;

        // Draw Labour lines for this job
        (sec.labour || []).forEach(l => {
          const sub = l.technician ? `Technician: ${l.technician}` : null;
          drawLineRow('Labor', l.description || 'Labour Service', sub, `${l.hours.toFixed(2)}`, fmt(l.rate), fmt(l.total), true);
          secTotal += (parseFloat(l.total) || 0);
        });

        // Draw Parts lines for this job
        (sec.parts || []).forEach(p => {
          const descStr = p.partNumber ? `${p.partNumber} ${p.description}` : (p.description || 'Replacement Part');
          drawLineRow('Parts', descStr, null, `${p.quantity.toFixed(2)}`, fmt(p.unitPrice), fmt(p.total), false);
          secTotal += (parseFloat(p.total) || 0);
        });

        drawJobSubtotal(secTotal);
      });

      if (rowIndex === 0) {
        drawLineRow('—', 'No billable line items recorded on this work order.', null, '—', '—', '$0.00');
      }

      drawHLine(ML, y, rightX, C.darkBorder, 1);
      y += 12;

      // ─── 5. TOTALS & REMITTANCE SUMMARY ─────────────────────────
      const totalsW = 215;
      const totalsX = rightX - totalsW;
      const remW = CW - totalsW - 20;

      const paymentTermsText =
        'Any warranties on the parts and accessories sold hereby are made by the manufacturer. ' +
        'You understand and agree that we make no warranties of any kind unless expressed in writing. ' +
        'You hereby authorize us to perform the repair work herein set forth and to purchase the necessary material and parts to perform such repair work. ' +
        'You agree that we are not responsible for loss or damage to your vehicle or articles left in your vehicle in case of fire, theft, or any other cause beyond our control or for any delays caused by unavailability of parts or delays in part shipments by the supplier or transporter. ' +
        'In addition, you agree that we are not responsible for damages to your vehicle from freezing due to lack of antifreeze. ' +
        'You hereby grant our employees permission to operate your vehicle on streets, highways, or elsewhere for the purpose of testing and/or inspection. ' +
        "You acknowledge and agree that an express mechanic's lien on your vehicle is granted to secure payment of this invoice for the repair work detailed in this invoice.";

      pdf.setFontSize(6.8);
      pdf.setFont('helvetica', 'normal');
      const wrappedTerms = pdf.splitTextToSize(paymentTermsText, remW - 18);
      const termsLineH = 8.8;
      const remH = Math.max(125, 22 + wrappedTerms.length * termsLineH + 46);

      if (y + remH > PH - 52) {
        pdf.addPage();
        y = 36;
      }

      // Left: Payment Information & Signature Box
      drawRect(ML, y, remW, remH, C.fillCard, C.border, 0.5);
      writeText('PAYMENT INFORMATION', ML + 9, y + 13, { size: 7.5, bold: true, color: C.title });
      let py = y + 24;
      wrappedTerms.forEach((line) => {
        writeText(line, ML + 9, py, { size: 6.8, color: C.body });
        py += termsLineH;
      });

      py += 10;
      writeText('Customer Signature:', ML + 9, py, { size: 7.5, bold: true, color: C.title });
      drawHLine(ML + 90, py + 1, ML + remW - 10, C.darkBorder, 0.6);

      py += 18;
      writeText('Printed Name:', ML + 9, py, { size: 7.5, bold: true, color: C.title });
      drawHLine(ML + 68, py + 1, ML + remW - 88, C.darkBorder, 0.6);
      writeText('Date:', ML + remW - 82, py, { size: 7.5, bold: true, color: C.title });
      drawHLine(ML + remW - 58, py + 1, ML + remW - 10, C.darkBorder, 0.6);

      // Right: Detailed Totals Block
      let ty = y;
      const drawTotalLine = (label, valStr, isBold = false) => {
        writeText(label, totalsX, ty + 10, { size: 8.5, bold: isBold, color: isBold ? C.title : C.body });
        writeText(valStr, rightX, ty + 10, { size: 8.5, bold: isBold, color: isBold ? C.title : C.body, align: 'right' });
        ty += 15;
      };

      drawTotalLine('Labor:', fmt(breakdown.labourTotal));
      drawTotalLine('Parts:', fmt(breakdown.partsTotal));
      if (breakdown.shopSupplies > 0) drawTotalLine('Shop Supplies:', fmt(breakdown.shopSupplies));

      drawHLine(totalsX, ty + 2, rightX, C.lightBorder, 0.5);
      ty += 5;
      drawTotalLine('Subtotal:', fmt(breakdown.subtotal), true);
      drawTotalLine(`Sales Tax (${breakdown.taxRate || 5}%):`, fmt(breakdown.taxAmount));

      if (invoice?.status === 'paid') {
        drawTotalLine('Amount Paid:', `-${fmt(breakdown.total)}`, true);
      }

      if (invoice?.status === 'paid') {
        drawTotalLine('Amount Paid:', `-${fmt(breakdown.total)}`, true);
      }

      // Balance Due Card
      ty += 4;
      const balH = 26;
      drawRect(totalsX, ty, totalsW, balH, C.fillHeader, C.darkBorder, 1);
      const balanceDue = invoice?.status === 'paid' ? '0.00' : (breakdown.total || 0).toFixed(2);
      writeText('BALANCE DUE:', totalsX + 8, ty + 17, { size: 9.5, bold: true, color: C.title });
      writeText(`$${parseFloat(balanceDue).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, rightX - 8, ty + 17, { size: 12, bold: true, color: C.title, align: 'right' });

      // ─── 6. PINNED FOOTER ────────────────────────────────────────
      const footY = PH - 42;
      drawHLine(ML, footY, rightX, C.lightBorder, 0.75);
      const footerShopStr = `${shop?.companyName || ''}  •  ${shop?.address || ''}  •  ${shop?.phone || ''}`;
      writeText(footerShopStr, ML, footY + 14, { size: 7, color: C.muted });
      writeText(`Page 1 of 1  •  Official Invoice Record  •  ${new Date().toLocaleDateString('en-CA')}`, rightX, footY + 14, { size: 7, color: C.muted, align: 'right' });

      pdf.save(`Invoice_${invoice?.id || 'fleet_invoice'}.pdf`);
    } catch (err) {
      console.error('PDF error:', err);
      alert('Failed to generate PDF: ' + (err?.message || err));
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    try {
      const paymentNotes = `Paid via ${paymentForm.method} on ${paymentForm.date}${paymentForm.reference ? ` (Ref: ${paymentForm.reference})` : ''}${paymentForm.notes ? ` - ${paymentForm.notes}` : ''}`;
      
      setInvoice(prev => ({ 
        ...prev, 
        status: 'paid', 
        paid_date: paymentForm.date, 
        paidDate: paymentForm.date,
        notes: prev.notes ? `${prev.notes}\n${paymentNotes}` : paymentNotes 
      }));
      setShowPaymentModal(false);
      
      const { error } = await supabase
        .from('invoices')
        .update({ 
          status: 'paid', 
          paid_date: paymentForm.date,
          notes: invoice?.notes ? `${invoice.notes}\n${paymentNotes}` : paymentNotes 
        })
        .eq('id', invoiceId);
        
      if (error) throw error;

      if (invoice?.work_order_id) {
        await supabase
          .from('work_orders')
          .update({ status: 'paid' })
          .eq('id', invoice.work_order_id);
      }

      alert(`✅ Payment of $${paymentForm.amount} recorded via ${paymentForm.method}!`);
    } catch (err) {
      alert(`Error recording payment: ${err.message}`);
      setInvoice(prev => ({ ...prev, status: 'draft' }));
    }
  };

  if (isLoading) {
    return <div className={styles.container} style={{ padding: '3rem', textAlign: 'center' }}>Loading invoice details...</div>;
  }

  if (error || !invoice) {
    return (
      <div className={styles.container}>
        <div style={{ padding: '2rem', textAlign: 'center' }}>
          <h2 style={{ color: 'red' }}>{error || 'Invoice not found'}</h2>
          <Link href="/dashboard/invoices" className="btn btn-primary" style={{ marginTop: '1rem', display: 'inline-block' }}>Back to Invoices</Link>
        </div>
      </div>
    );
  }

  const linkedWoId = workOrder?.id || invoice?.work_order_id || (typeof invoiceId === 'string' && invoiceId.startsWith('INV-') ? `WO-${invoiceId.replace('INV-', '')}` : null);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '12px' }}>
          {linkedWoId && (
            <Link 
              href={`/dashboard/jobs/${linkedWoId}`} 
              className="no-print"
              style={{ 
                display: 'inline-flex', 
                alignItems: 'center', 
                gap: '6px', 
                padding: '6px 14px', 
                fontSize: '13px', 
                fontWeight: 600, 
                color: '#fff', 
                backgroundColor: 'var(--color-primary, #2563eb)', 
                borderRadius: '8px', 
                textDecoration: 'none',
                boxShadow: '0 1px 2px rgba(0,0,0,0.06)'
              }}
            >
              <ArrowLeft size={15} /> Back to Work Order #{linkedWoId}
            </Link>
          )}
          <Link 
            href="/dashboard/invoices" 
            className="no-print"
            style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '6px', 
              padding: '6px 12px', 
              fontSize: '13px', 
              fontWeight: 500, 
              color: 'var(--color-text-secondary, #64748b)', 
              backgroundColor: 'var(--color-surface, #f8fafc)', 
              border: '1px solid var(--color-border, #e2e8f0)', 
              borderRadius: '8px', 
              textDecoration: 'none' 
            }}
          >
            ← Back to Invoices
          </Link>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <h1 className={styles.title}>Invoice {invoice.id}</h1>
          <span style={{fontSize:'10px', background:'var(--color-primary)', color:'white', padding:'3px 6px', borderRadius:'10px', alignSelf: 'center'}}>SUPABASE</span>
          {linkedWoId && (
            <Link
              href={`/dashboard/jobs/${linkedWoId}`}
              className="no-print"
              title="Click to go to linked Work Order"
              style={{
                fontSize: '12px',
                background: '#EEF2FF',
                color: '#4F46E5',
                padding: '4px 10px',
                borderRadius: '10px',
                fontWeight: 600,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                border: '1px solid #C7D2FE'
              }}
            >
              Source: WO #{linkedWoId} ↗
            </Link>
          )}
        </div>
      </div>

      <div className={styles.detailLayout}>
        <div className={styles.invoicePaper}>
          {/* Header */}
          <div className={styles.invHeader} style={{ flexDirection: logoPreferences.logoAlignment === 'right' ? 'row-reverse' : 'row' }}>
            <div className={styles.companyInfoArea}>
              {logoUrl && logoPreferences.showLogoOnInvoices && (
                <div className={styles.invoiceLogoContainer}>
                  <img
                    src={logoUrl}
                    alt="Shop Logo"
                    className={styles.invoiceLogoImg}
                    style={{
                      maxHeight: logoPreferences.logoSize === 'small' ? '50px' : logoPreferences.logoSize === 'large' ? '90px' : '70px'
                    }}
                  />
                </div>
              )}
              <div className={styles.companyInfo}>
                <h2>{shop.companyName}</h2>
                <p>{shop.address}</p>
                <p>{shop.phone} | {shop.email}</p>
                <p>{shop.taxNumber}</p>
              </div>
            </div>
            <div className={styles.invMeta}>
              <h1 className={styles.invTitle}>INVOICE</h1>
              <div className={styles.metaGrid}>
                <div className={styles.metaLabel}>Invoice #:</div>
                <div className={styles.metaValue}>{invoice.id}</div>
                <div className={styles.metaLabel}>Date:</div>
                <div className={styles.metaValue}>{new Date(invoice.issueDate || Date.now()).toLocaleDateString()}</div>
                <div className={styles.metaLabel}>Due Date:</div>
                <div className={styles.metaValue}>{new Date(invoice.dueDate || Date.now()).toLocaleDateString()}</div>
                <div className={styles.metaLabel}>Status:</div>
                <div className={styles.metaValue}>
                  <select
                    className={`${styles.statusSelect} ${styles[invoice.status?.toLowerCase() || 'draft']}`}
                    value={invoice.status?.toLowerCase() || 'draft'}
                    onChange={(e) => handleUpdateInvoiceStatus(e.target.value)}
                    title="Click to change invoice status"
                  >
                    <option value="draft">Draft (Unpaid)</option>
                    <option value="sent">Sent</option>
                    <option value="paid">Paid</option>
                    <option value="overdue">Overdue</option>
                  </select>
                </div>
                <div className={styles.metaLabel}>Actions:</div>
                <div className={styles.metaValue} style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                  {linkedWoId && (
                    <Link
                      href={`/dashboard/jobs/${linkedWoId}`}
                      className={`${styles.iconBtn} no-print`}
                      title={`Open Work Order #${linkedWoId}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '4px 10px',
                        fontSize: '12px',
                        cursor: 'pointer',
                        textDecoration: 'none',
                        color: 'var(--color-primary)',
                        backgroundColor: 'rgba(37, 99, 235, 0.08)',
                        border: '1px solid var(--color-primary)',
                        borderRadius: '6px',
                        fontWeight: 600
                      }}
                    >
                      <ArrowLeft size={13} /> Work Order #{linkedWoId}
                    </Link>
                  )}
                  <button
                    className={`${styles.iconBtn} no-print`}
                    title="Print Invoice"
                    onClick={() => window.print()}
                    style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '4px 10px', fontSize: '12px', cursor: 'pointer' }}
                  >
                    <Printer size={14} /> Print
                  </button>
                  <button
                    className={`${styles.iconBtn} no-print`}
                    title="Download Invoice as PDF (invoice area only)"
                    onClick={handleDownloadInvoicePdf}
                    style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '4px 10px', fontSize: '12px', cursor: 'pointer', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: '6px' }}
                  >
                    <Printer size={14} /> Download PDF
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Customer / Bill To & Work Order Meta */}
          <div className={styles.billToSection}>
            <div className={styles.billTo}>
              <h3>BILL TO</h3>
              <p className={styles.customerName}>{customer?.company || customer?.companyName || workOrder?.customer_name || 'Valued Fleet Customer'}</p>
              <p>{customer?.contact || customer?.contactName || customer?.contact_name || ''}</p>
              <p>{customer?.address || ''}</p>
              <p>{customer?.email || ''}</p>
              <p>{customer?.phone || ''}</p>
              {customer?.tax_setting && (
                <p>{formatPstLabel(customer.tax_setting)}</p>
              )}
            </div>

            <div className={styles.billTo} style={{ borderLeft: '1px solid var(--color-border)', paddingLeft: '20px' }}>
              <h3>JOB / VEHICLE REFERENCE</h3>
              {linkedWoId ? (
                <p style={{ fontSize: '15px', fontWeight: 700, margin: '0 0 4px 0' }}>
                  <Link 
                    href={`/dashboard/jobs/${linkedWoId}`} 
                    style={{ 
                      color: 'var(--color-primary)', 
                      textDecoration: 'none', 
                      display: 'inline-flex', 
                      alignItems: 'center', 
                      gap: '4px' 
                    }}
                    title={`Open Work Order #${linkedWoId}`}
                  >
                    Work Order #{linkedWoId} <ExternalLink size={14} />
                  </Link>
                </p>
              ) : (
                <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text-secondary)', margin: '0 0 4px 0' }}>Direct Invoice</p>
              )}
              <p><strong>Unit / Truck:</strong> {workOrder?.unit_display || 'Heavy Duty Fleet Unit'}</p>
              {workOrder?.trailer && <p><strong>Trailer:</strong> {workOrder.trailer}</p>}
              <p>
                <strong>Kilometers:</strong>{' '}
                {(unit?.mileage ?? workOrder?.mileage ?? workOrder?.kilometers) != null &&
                (unit?.mileage ?? workOrder?.mileage ?? workOrder?.kilometers) !== ''
                  ? `${Number(unit?.mileage ?? workOrder?.mileage ?? workOrder?.kilometers).toLocaleString()} km`
                  : '—'}
              </p>
              <p><strong>VIN:</strong> {unit?.vin || workOrder?.vin || '—'}</p>
            </div>
          </div>

          {/* Line Items Table (Structured by Job Section) */}
          <table className={styles.itemsTable}>
            <thead>
              <tr>
                <th style={{ width: '90px' }}>Item</th>
                <th>Description</th>
                <th className={styles.right} style={{ width: '100px' }}>Qty</th>
                <th className={styles.right} style={{ width: '120px' }}>Rate</th>
                <th className={styles.right} style={{ width: '130px' }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {(breakdown.jobSections && breakdown.jobSections.length > 0) ? (
                breakdown.jobSections.map((sec, secIdx) => {
                  const secLabourTotal = (sec.labour || []).reduce((s, l) => s + (parseFloat(l.total) || 0), 0);
                  const secPartsTotal = (sec.parts || []).reduce((s, p) => s + (parseFloat(p.total) || 0), 0);
                  const secSubtotal = secLabourTotal + secPartsTotal;

                  return (
                    <React.Fragment key={`sec-${secIdx}`}>
                      {/* Job Section Header Row */}
                      <tr style={{ backgroundColor: '#f8fafc', borderTop: secIdx > 0 ? '2px solid #cbd5e1' : 'none' }}>
                        <td colSpan="5" style={{ padding: '10px 14px', borderBottom: '1px solid #cbd5e1' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <strong style={{ fontSize: '14px', color: '#0f172a', fontWeight: 800 }}>
                              {sec.name?.toUpperCase().startsWith('JOB') ? sec.name : `Job ${secIdx + 1}: ${sec.name}`}
                            </strong>
                          </div>
                        </td>
                      </tr>

                      {/* Labour lines for this job */}
                      {sec.labour && sec.labour.length > 0 && sec.labour.map((l, lIdx) => (
                        <tr key={`sec-${secIdx}-labour-${lIdx}`}>
                          <td style={{ fontWeight: 600, color: '#475569' }}>Labor</td>
                          <td>
                            <div style={{ fontStyle: 'italic', color: '#1e293b', whiteSpace: 'pre-wrap', lineHeight: 1.45 }}>{l.description}</div>
                            {l.technician && (
                              <span style={{ display: 'block', fontSize: '11px', color: 'var(--color-text-secondary)', marginTop: '2px', fontStyle: 'normal' }}>
                                Technician: {l.technician}
                              </span>
                            )}
                          </td>
                          <td className={styles.right}>{l.hours.toFixed(2)}</td>
                          <td className={styles.right}>${l.rate.toFixed(2)}</td>
                          <td className={styles.right}><strong>${l.total.toFixed(2)}</strong></td>
                        </tr>
                      ))}

                      {/* Parts lines for this job */}
                      {sec.parts && sec.parts.length > 0 && sec.parts.map((p, pIdx) => (
                        <tr key={`sec-${secIdx}-part-${pIdx}`}>
                          <td style={{ fontWeight: 600, color: '#475569' }}>Parts</td>
                          <td>
                            <div style={{ fontWeight: 600, color: '#0f172a' }}>
                              {p.partNumber ? `${p.partNumber} ${p.description}` : p.description}
                            </div>
                          </td>
                          <td className={styles.right}>{p.quantity.toFixed(2)}</td>
                          <td className={styles.right}>${p.unitPrice.toFixed(2)}</td>
                          <td className={styles.right}><strong>${p.total.toFixed(2)}</strong></td>
                        </tr>
                      ))}

                      {(!sec.labour || sec.labour.length === 0) && (!sec.parts || sec.parts.length === 0) && (
                        <tr>
                          <td colSpan="5" style={{ textAlign: 'center', padding: '1rem', color: 'var(--color-text-secondary)', fontSize: '12px' }}>
                            No line items recorded in this job section.
                          </td>
                        </tr>
                      )}

                      {/* Job Section Subtotal Row */}
                      <tr style={{ backgroundColor: '#ffffff', borderBottom: '2px solid #e2e8f0' }}>
                        <td colSpan="3" style={{ borderBottom: 'none' }}></td>
                        <td style={{ textAlign: 'right', fontWeight: 700, fontSize: '13px', color: '#334155', padding: '10px 12px' }}>
                          Line items subtotal:
                        </td>
                        <td className={styles.right} style={{ fontWeight: 700, fontSize: '13px', color: '#0f172a', padding: '10px 12px' }}>
                          ${secSubtotal.toFixed(2)}
                        </td>
                      </tr>
                    </React.Fragment>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-secondary)' }}>
                    No billable items recorded on this work order.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Totals Strictly Recalculated from Line Items */}
          <div className={styles.totals}>
            <div className={styles.totalRow}>
              <span>Labor</span>
              <span>${breakdown.labourTotal.toFixed(2)}</span>
            </div>
            <div className={styles.totalRow}>
              <span>Parts</span>
              <span>${breakdown.partsTotal.toFixed(2)}</span>
            </div>
            <div className={styles.totalRow} style={{ alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontWeight: 600 }}>Shop Supplies</span>
                <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>
                  {invoice?.status !== 'paid' ? 'Click amount to edit' : 'Environmental & Supplies'}
                </span>
              </div>
              {invoice?.status !== 'paid' ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ fontWeight: 600 }}>$</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={breakdown.shopSupplies.toFixed(2)}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => handleInvoiceShopSuppliesChange(e.target.value)}
                    style={{
                      width: '85px',
                      padding: '3px 6px',
                      textAlign: 'right',
                      fontWeight: 700,
                      fontSize: '13px',
                      borderRadius: '4px',
                      border: '1px solid var(--color-border)',
                      backgroundColor: 'var(--color-surface)',
                      color: 'var(--color-text)'
                    }}
                  />
                </div>
              ) : (
                <span>${breakdown.shopSupplies.toFixed(2)}</span>
              )}
            </div>
            <div className={styles.totalRow} style={{ borderTop: '1px solid var(--color-border)', paddingTop: '6px' }}>
              <span style={{ fontWeight: 600 }}>Subtotal</span>
              <span style={{ fontWeight: 600 }}>${breakdown.subtotal.toFixed(2)}</span>
            </div>
            <div className={styles.totalRow}>
              <span>Sales Tax ({breakdown.taxRate}%)</span>
              <span>${breakdown.taxAmount.toFixed(2)}</span>
            </div>
            <div className={`${styles.totalRow} ${styles.grand}`}>
              <span>TOTAL</span>
              <span>${breakdown.total.toFixed(2)}</span>
            </div>
            {invoice.status === 'paid' && (
              <div className={styles.totalRow} style={{ color: '#166534', fontWeight: 600 }}>
                <span>Amount Paid</span>
                <span>-${breakdown.total.toFixed(2)}</span>
              </div>
            )}
            <div className={styles.totalRow} style={{ fontWeight: 800, fontSize: '16px', color: invoice.status === 'paid' ? '#166534' : '#0f172a', borderTop: '2px solid #0f172a', paddingTop: '8px' }}>
              <span>Balance Due</span>
              <span>${invoice.status === 'paid' ? '0.00' : breakdown.total.toFixed(2)}</span>
            </div>
          </div>

          <div className={styles.notes}>
            <p><strong>Payment Terms:</strong> Net 30</p>
            <p>Please make cheques payable to {shop.companyName}. Thank you for your business!</p>
          </div>
        </div>

        {/* Sidebar Actions */}
        <div className={styles.sidebar}>
          <div className={styles.sidebarCard}>
            <h3 className={styles.sidebarTitle}>Actions</h3>
            {workOrder && (
              <button 
                className="btn btn-outline" 
                style={{ width: '100%', justifyContent: 'flex-start', color: 'var(--color-primary)', borderColor: 'var(--color-primary)' }}
                onClick={handleSyncFromWO}
                disabled={isSyncing}
                title="Re-pull and recalculate latest labor and parts directly from Work Order"
              >
                <RefreshCw size={18} /> {isSyncing ? 'Syncing...' : 'Sync from Work Order'}
              </button>
            )}
            <button 
              className="btn btn-outline" 
              style={{width: '100%', justifyContent: 'flex-start'}}
              onClick={openEmailModal}
            >
              <Mail size={18} /> Email Invoice
            </button>
            <button 
              className="btn btn-primary" 
              style={{width: '100%', justifyContent: 'flex-start'}}
              onClick={() => setShowPaymentModal(true)}
            >
              <DollarSign size={18} /> Record Payment
            </button>
            <button 
              className="btn btn-primary" 
              style={{width: '100%', justifyContent: 'flex-start'}}
              onClick={handleDownloadInvoicePdf}
              title="Download clean, high-resolution vector PDF of this invoice only"
            >
              <Download size={18} /> Download Invoice PDF
            </button>
            <button 
              className="btn btn-outline" 
              style={{width: '100%', justifyContent: 'flex-start'}}
              onClick={() => window.print()}
              title="Print invoice via browser printer"
            >
              <Printer size={18} /> Print (Browser)
            </button>

            {/* Reversible Paid/Unpaid Action */}
            {invoice.status === 'paid' ? (
              <button 
                className="btn btn-outline" 
                style={{
                  width: '100%', 
                  justifyContent: 'flex-start', 
                  color: '#d97706', 
                  borderColor: '#fde68a',
                  backgroundColor: '#fffbeb'
                }} 
                onClick={() => handleUpdateInvoiceStatus('draft')}
                title="Accidentally marked paid? Click to reverse to Unpaid (Draft)"
              >
                <RotateCcw size={18} /> Reverse to Unpaid (Draft)
              </button>
            ) : (
              <button 
                className="btn btn-outline" 
                style={{
                  width: '100%', 
                  justifyContent: 'flex-start', 
                  color: '#10b981', 
                  borderColor: '#10b981',
                  backgroundColor: '#ecfdf5'
                }} 
                onClick={() => handleUpdateInvoiceStatus('paid')}
              >
                <CheckCircle size={18} /> Mark as Paid
              </button>
            )}

            {/* Quick Status Switcher */}
            <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--color-border)' }}>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: '6px', textTransform: 'uppercase' }}>
                Change Status
              </label>
              <select
                className={`${styles.statusSelect} ${styles[invoice.status?.toLowerCase() || 'draft']}`}
                style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', fontSize: '13px' }}
                value={invoice.status?.toLowerCase() || 'draft'}
                onChange={(e) => handleUpdateInvoiceStatus(e.target.value)}
              >
                <option value="draft">Draft (Unpaid)</option>
                <option value="sent">Sent</option>
                <option value="paid">Paid</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Email Invoice Confirmation Modal */}
      {showEmailModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.emailModalContent}>
            <div className={styles.modalHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#EFF6FF', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Mail size={18} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '17px' }}>Send Invoice #{invoice.id}</h3>
                  <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>Confirm recipient email & optional shop CC</span>
                </div>
              </div>
              <button className={styles.closeBtn} onClick={() => setShowEmailModal(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSendEmail}>
              {/* To Customer */}
              <div className={styles.formGroup}>
                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>Recipient Customer Email *</span>
                  <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>{customer?.company || 'Customer'}</span>
                </label>
                <input 
                  type="email" 
                  value={emailForm.to}
                  onChange={e => setEmailForm({ ...emailForm, to: e.target.value })}
                  placeholder="customer@email.com"
                  required
                  autoFocus
                />
              </div>

              {/* CC Shop Email Checkbox & Custom CC */}
              <div className={styles.formGroup} style={{ background: '#F8FAFC', padding: '10px 12px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', margin: 0, fontWeight: 500, fontSize: '13px' }}>
                  <input 
                    type="checkbox" 
                    checked={emailForm.ccShop}
                    onChange={e => setEmailForm({ ...emailForm, ccShop: e.target.checked })}
                    style={{ width: '16px', height: '16px', cursor: 'pointer', margin: 0 }}
                  />
                  <span>CC Your Shop Email: <strong style={{ color: 'var(--color-primary)' }}>{shop.email || ''}</strong></span>
                </label>
              </div>

              {/* Additional CCs */}
              <div className={styles.formGroup}>
                <label>Additional CC Email(s) <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)', fontWeight: 'normal' }}>(optional, comma separated)</span></label>
                <input 
                  type="text" 
                  value={emailForm.additionalCc}
                  onChange={e => setEmailForm({ ...emailForm, additionalCc: e.target.value })}
                  placeholder="e.g. accounting@fleetcompany.com, manager@shop.com"
                />
              </div>

              {/* Subject */}
              <div className={styles.formGroup}>
                <label>Email Subject *</label>
                <input 
                  type="text" 
                  value={emailForm.subject}
                  onChange={e => setEmailForm({ ...emailForm, subject: e.target.value })}
                  required
                />
              </div>

              {/* Message Body */}
              <div className={styles.formGroup}>
                <label>Email Message</label>
                <textarea 
                  value={emailForm.message}
                  onChange={e => setEmailForm({ ...emailForm, message: e.target.value })}
                  rows={6}
                  style={{ resize: 'vertical', fontSize: '13px', lineHeight: 1.5 }}
                />
              </div>

              {/* Attached Assets Notice */}
              <div className={styles.emailAttachmentBox}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Paperclip size={14} color="var(--color-primary)" />
                  <span>Attached: <strong>Invoice_{invoice.id}.pdf</strong></span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ color: '#059669', fontWeight: 600 }}>✓ Customer Portal Link Active</span>
                </div>
              </div>

              <div className={styles.modalActions} style={{ marginTop: '16px' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowEmailModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={sendingEmail} style={{ gap: '6px' }}>
                  <Send size={16} /> {sendingEmail ? 'Sending Email...' : 'Send Invoice Email'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3>Record Payment</h3>
              <button className={styles.closeBtn} onClick={() => setShowPaymentModal(false)}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleRecordPayment}>
              <div className={styles.formGroup}>
                <label>Amount</label>
                <input 
                  type="number" 
                  step="0.01" 
                  value={paymentForm.amount}
                  onChange={e => setPaymentForm({...paymentForm, amount: e.target.value})}
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label>Payment Method</label>
                <select 
                  value={paymentForm.method}
                  onChange={e => setPaymentForm({...paymentForm, method: e.target.value})}
                >
                  <option>Credit Card</option>
                  <option>EFT</option>
                  <option>Cheque</option>
                  <option>Cash</option>
                </select>
              </div>
              <div className={styles.formGroup}>
                <label>Date</label>
                <input 
                  type="date" 
                  value={paymentForm.date}
                  onChange={e => setPaymentForm({...paymentForm, date: e.target.value})}
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label>Reference #</label>
                <input 
                  type="text" 
                  value={paymentForm.reference}
                  onChange={e => setPaymentForm({...paymentForm, reference: e.target.value})}
                  placeholder="e.g. Cheque #, Trx ID"
                />
              </div>
              <div className={styles.formGroup}>
                <label>Notes (Optional)</label>
                <textarea 
                  value={paymentForm.notes}
                  onChange={e => setPaymentForm({...paymentForm, notes: e.target.value})}
                  rows={3}
                />
              </div>
              <div className={styles.modalActions}>
                <button type="button" className="btn btn-outline" onClick={() => setShowPaymentModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Payment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
