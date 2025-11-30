const parseSize = (sizeStr) => {
  const [r, c] = sizeStr.split("x").map(n => parseInt(n, 10));
  return { rows: r, cols: c };
};

const createMatrixGrid = (container, rows, cols, fillRandom = false) => {
  container.innerHTML = "";
  container.style.gridTemplateColumns = `repeat(${cols}, minmax(48px, auto))`;
  for (let i = 0; i < rows * cols; i++) {
    const input = document.createElement("input");
    input.type = "number";
    input.step = "any";
    input.placeholder = "0";
    input.value = fillRandom ? (Math.random() * 10 - 5).toFixed(2) : "";
    container.appendChild(input);
  }
};

const readMatrix = (container, rows, cols) => {
  const inputs = Array.from(container.querySelectorAll("input"));
  const M = [];
  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const val = parseFloat(inputs[idx].value);
      row.push(Number.isFinite(val) ? val : 0);
    }
    M.push(row);
  }
  return M;
};

const multiply = (A, B) => {
  const rowsA = A.length, colsA = A[0].length;
  const rowsB = B.length, colsB = B[0].length;
  if (colsA !== rowsB) throw new Error("Las columnas de A deben igualar las filas de B.");
  const R = Array.from({ length: rowsA }, () => Array(colsB).fill(0));
  for (let i = 0; i < rowsA; i++) {
    for (let k = 0; k < colsB; k++) {
      let sum = 0;
      for (let j = 0; j < colsA; j++) {
        sum += A[i][j] * B[j][k];
      }
      R[i][k] = sum;
    }
  }
  return R;
};

const renderResult = (container, R) => {
  const rows = R.length, cols = R[0].length;
  container.innerHTML = "";
  container.style.gridTemplateColumns = `repeat(${cols}, minmax(48px, auto))`;
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const cell = document.createElement("input");
      cell.type = "text";
      cell.readOnly = true;
      cell.value = Number.isFinite(R[i][j]) ? Number(R[i][j].toFixed(4)) : "";
      container.appendChild(cell);
    }
  }
};

const messageEl = document.getElementById("message");
const setMessage = (text, type = "ok") => {
  messageEl.className = `message ${type}`;
  messageEl.textContent = text;
};

const sizeASelect = document.getElementById("sizeA");
const sizeBSelect = document.getElementById("sizeB");
const matrixAContainer = document.getElementById("matrixA");
const matrixBContainer = document.getElementById("matrixB");
const matrixRContainer = document.getElementById("matrixR");

document.getElementById("generate").addEventListener("click", () => {
  const { rows: rA, cols: cA } = parseSize(sizeASelect.value);
  const { rows: rB, cols: cB } = parseSize(sizeBSelect.value);

  createMatrixGrid(matrixAContainer, rA, cA, false);
  createMatrixGrid(matrixBContainer, rB, cB, false);
  matrixRContainer.innerHTML = "";
  setMessage(`Matrices generadas: A (${rA}×${cA}) y B (${rB}×${cB}).`, "ok");
});

document.getElementById("randomize").addEventListener("click", () => {
  const { rows: rA, cols: cA } = parseSize(sizeASelect.value);
  const { rows: rB, cols: cB } = parseSize(sizeBSelect.value);

  createMatrixGrid(matrixAContainer, rA, cA, true);
  createMatrixGrid(matrixBContainer, rB, cB, true);
  matrixRContainer.innerHTML = "";
  setMessage("Matrices aleatorias generadas.", "ok");
});

document.getElementById("calculate").addEventListener("click", () => {
  try {
    const { rows: rA, cols: cA } = parseSize(sizeASelect.value);
    const { rows: rB, cols: cB } = parseSize(sizeBSelect.value);

    if (cA !== rB) {
      setMessage(`Multiplicación inválida: columnas de A (${cA}) ≠ filas de B (${rB}).`, "warn");
      return;
    }

    const A = readMatrix(matrixAContainer, rA, cA);
    const B = readMatrix(matrixBContainer, rB, cB);

    const R = multiply(A, B);
    renderResult(matrixRContainer, R);
    setMessage(`Resultado: matriz ${rA}×${cB} calculada.`, "ok");
  } catch (err) {
    setMessage(err.message || "Error al calcular.", "error");
  }
});

document.getElementById("exportPDF").addEventListener("click", async () => {
  try {
    setMessage("Generando PDF...", "ok");
    const exportArea = document.querySelector(".export-area");
    const canvas = await html2canvas(exportArea, { scale: 2, backgroundColor: null });
    const imgData = canvas.toDataURL("image/png");

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const margin = 28;
    const imgWidth = pageWidth - margin * 2;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(16);
    pdf.text("Simulador de Matrices — Resultado", margin, 40);
    pdf.addImage(imgData, "PNG", margin, 60, imgWidth, imgHeight);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.text("Generado automáticamente desde la interfaz.", margin, 60 + imgHeight + 20);

    pdf.save("resultado-matrices.pdf");
    setMessage("PDF exportado correctamente.", "ok");
  } catch (err) {
    console.error(err);
    setMessage("No se pudo exportar el PDF.", "error");
  }
});

window.addEventListener("DOMContentLoaded", () => {
  const { rows: rA, cols: cA } = parseSize(sizeASelect.value);
  const { rows: rB, cols: cB } = parseSize(sizeBSelect.value);
  createMatrixGrid(matrixAContainer, rA, cA, false);
  createMatrixGrid(matrixBContainer, rB, cB, false);
});
