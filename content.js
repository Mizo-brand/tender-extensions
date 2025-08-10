function addTechButton() {
  const rowSelector = "#search-result > tbody > tr";
  const lotCellSelector = "td:nth-child(1) > strong";

  const processRows = () => {
    const rows = document.querySelectorAll(rowSelector);

    rows.forEach((row) => {
      const lotCell = row.querySelector(lotCellSelector);

      if (lotCell && !row.querySelector(".lot-import-button")) {
        const importButton = document.createElement("button");
        importButton.innerText = "Тех";
        importButton.className = "lot-import-button";
        importButton.style.marginLeft = "10px";
        importButton.style.cursor = "pointer";

        const lotNumber = lotCell.textContent.trim();
        importButton.dataset.lotNumber = lotNumber;

        importButton.onclick = () => {
          const lotNumberOnClick = importButton.dataset.lotNumber;
          const apiUrl = "https://lotbot-chromeextentiontehspecc-beta-01-486056620600.us-central1.run.app";

          importButton.innerText = "Поиск...";
          importButton.disabled = true;

          const targetCellForRemoval = row.querySelector("td:nth-child(3)");
          if (targetCellForRemoval) {
            const oldResult = targetCellForRemoval.querySelector(".api-result");
            if (oldResult) {
              if (oldResult.previousSibling && oldResult.previousSibling.tagName === 'BR') {
                oldResult.previousSibling.remove();
              }
              oldResult.remove();
            }
          }

          fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ lotNumber: lotNumberOnClick })
          })
            .then(response => {
              if (!response.ok) {
                return response.json().then(errorBody => {
                  throw new Error(errorBody.error || `Ошибка сети: ${response.status}`);
                }).catch(() => {
                  throw new Error(`Ошибка сети: ${response.status}`);
                });
              }
              return response.json();
            })
            .then(data => {
              const resultContainer = document.createElement("div");
              resultContainer.className = "api-result";
              resultContainer.style.marginTop = "5px";
              resultContainer.style.display = "block";
              resultContainer.style.color = "#333";
              resultContainer.style.backgroundColor = "#f5f5f5";
              resultContainer.style.border = "1px solid #ddd";
              resultContainer.style.padding = "5px";
              resultContainer.style.borderRadius = "4px";

              // Случай 1: Текст не извлекся
              if (data && data.extracted_text && data.extracted_text.includes("Скачайте тех.спек")) {
                resultContainer.innerText = "Скачайте тех. спец. вручную";

                if (data.file_urls && data.file_urls.length > 0) {
                  data.file_urls.forEach(url => {
                    const sourceLink = document.createElement("a");
                    sourceLink.href = url;
                    sourceLink.target = "_blank";
                    sourceLink.innerText = " [Ссылка на тех. спец.]";
                    sourceLink.title = "Открыть исходный файл тех. спецификации";
                    sourceLink.style.color = "blue";
                    sourceLink.style.fontSize = "0.9em";
                    sourceLink.style.textDecoration = "underline";
                    resultContainer.appendChild(sourceLink);
                  });
                }

              // Случай 2: Текст успешно извлечен
              } else if (data && data.extracted_text) {
                const copyButton = document.createElement("button");
                copyButton.innerText = "Скопировать >>";
                copyButton.style.color = "green";
                copyButton.style.marginBottom = "8px";
                copyButton.style.padding = "4px 8px";
                copyButton.style.fontSize = "12px";
                copyButton.style.cursor = "pointer";
                copyButton.style.border = "1px solid #ccc";
                copyButton.style.borderRadius = "3px";
                copyButton.style.background = "white";

                copyButton.onclick = () => {
                  navigator.clipboard.writeText(data.extracted_text).then(() => {
                    const originalColor = copyButton.style.color;
                    copyButton.innerText = "Скопировано!";
                    copyButton.style.color = originalColor;
                    copyButton.disabled = true;

                    setTimeout(() => {
                      copyButton.innerText = "Скопировать >>";
                      copyButton.disabled = false;
                    }, 2000);
                  }).catch(err => {
                    console.error('Ошибка копирования текста: ', err);
                    alert('Не удалось скопировать текст.');
                  });
                };

                resultContainer.appendChild(copyButton);

                const textSpan = document.createElement("span");
                textSpan.innerText = data.extracted_text;
                resultContainer.appendChild(textSpan);

                if (data.file_urls && data.file_urls.length > 0) {
                  data.file_urls.forEach(url => {
                    const sourceLink = document.createElement("a");
                    sourceLink.href = url;
                    sourceLink.target = "_blank";
                    sourceLink.innerText = " [Ссылка на тех. спец.]";
                    sourceLink.title = "Открыть исходный файл тех. спецификации";
                    sourceLink.style.color = "blue";
                    sourceLink.style.fontSize = "0.9em";
                    sourceLink.style.textDecoration = "underline";
                    resultContainer.appendChild(sourceLink);
                  });
                }

              // Случай 3: Сообщение или ошибка
              } else if (data && data.message) {
                resultContainer.innerText = data.message;
                resultContainer.style.color = "orange";
                resultContainer.style.fontWeight = "bold";

                // Показываем ссылки, если они есть
                if (data.file_urls && data.file_urls.length > 0) {
                  data.file_urls.forEach(url => {
                    const sourceLink = document.createElement("a");
                    sourceLink.href = url;
                    sourceLink.target = "_blank";
                    sourceLink.innerText = " [Ссылка на тех. спец.]";
                    sourceLink.title = "Открыть исходный файл тех. спецификации";
                    sourceLink.style.color = "blue";
                    sourceLink.style.fontSize = "0.9em";
                    sourceLink.style.textDecoration = "underline";
                    resultContainer.appendChild(sourceLink);
                  });
                }

              } else if (data && data.error) {
                resultContainer.innerText = `Ошибка API: ${data.error}`;
                resultContainer.style.color = "orange";
              } else {
                resultContainer.innerText = "Неизвестный ответ от сервера";
              }

              const targetCell = row.querySelector("td:nth-child(3)");
              if (targetCell) {
                targetCell.appendChild(document.createElement("br"));
                targetCell.appendChild(resultContainer);
              } else {
                lotCell.parentNode.appendChild(resultContainer);
              }
            })
            .catch(error => {
              console.error("Ошибка при запросе к API:", error);
              const errorElement = document.createElement("span");
              errorElement.className = "api-result";
              errorElement.style.marginTop = "5px";
              errorElement.style.display = "block";
              errorElement.style.color = "red";
              errorElement.innerText = error.message || "Ошибка!";

              const targetCell = row.querySelector("td:nth-child(3)");
              if (targetCell) {
                targetCell.appendChild(document.createElement("br"));
                targetCell.appendChild(errorElement);
              } else {
                lotCell.parentNode.appendChild(errorElement);
              }
            })
            .finally(() => {
              importButton.innerText = "Тех";
              importButton.disabled = false;
            });
        };

        lotCell.parentNode.appendChild(importButton);
      }
    });
  };

  const observer = new MutationObserver(processRows);
  observer.observe(document.body, { childList: true, subtree: true });

  processRows();
}

addTechButton();
