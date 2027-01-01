/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
(function(){const {useState,useEffect,useRef,useMemo}=PreviewDOM;
function Messenger({ rawContent = "", ...props }) {
  const safeText = (value) => {
    if (value === void 0 || value === null) return "";
    return String(value).replace(/&/g, "＆").replace(/</g, "＜").replace(/>/g, "＞").replace(/"/g, "＂").replace(/'/g, "＇").replace(/[{}]/g, "").replace(/\s+/g, " ").trim();
  };
  const a = [props.u, props.userName, props.user, props.name, props.user_name, props.username, props.userDisplayName, props.displayName, props.personaName, props.playerName, props.pcName];
  const b = a.find((n) => typeof n === "string" && n.trim() !== "" && !/^\{\{(?:[uU]ser|user_name)\}\}$/u.test(n.trim()));
  const c = b ? b.trim() : "당신";
  const { messages: d } = useMemo(() => {
    if (!rawContent) return { messages: [] };
    const k = rawContent.replace(/\|\s*게시글:\s*[\s\S]*?\s*\|\s*[\s\S]*?\s*\|/g, "");
    const l = [];
    const m = /^\s*\[\s*보내는\s*메시지\s*:\s*((?:(?!\[\s*보내는\s*메시지\s*:)[\s\S])+)\]\s*$/g;
    let o;
    while ((o = m.exec(k)) !== null) {
      let p = (o[1] || "").trim();
      if (p && !/<\s*\/?\s*Messenger\b|보내는\s*메시지\s*:\s*$/.test(p)) {
        const q = p.replace(/{{[uU]ser}}/g, c).replace(/\{\{user_name\}\}/g, c).replace(/^\s*보내는\s*메시지\s*:\s*/, "").trim();
        if (q) l.push({ text: q });
      }
    }
    return { messages: l.slice(-1) };
  }, [rawContent, c]);
  const e = !rawContent;
  if (d.length === 0 && !e) return null;
  const f = "#FFFFFF";
  const g = "#000000";
  const h = "#E9E9EB";
  const j = "#D1D1D6";
  return /* @__PURE__ */ PreviewDOM.createElement("div", { style: { width: "100vw", maxWidth: "100vw", marginLeft: "calc(50% - 50vw)", marginRight: "calc(50% - 50vw)", padding: "0 10px", boxSizing: "border-box", display: "flex", justifyContent: "center" } }, /* @__PURE__ */ PreviewDOM.createElement("div", { style: { width: "100%", maxWidth: "400px", backgroundColor: f, borderRadius: "25px", display: "flex", flexDirection: "column", overflow: "hidden", border: `0.5px solid ${j}`, margin: "10px 0", boxShadow: "0 8px 24px rgba(0,0,0,0.12)", fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif", boxSizing: "border-box" } }, /* @__PURE__ */ PreviewDOM.createElement("div", { style: { flex: 1, padding: "16px 14px", display: "flex", flexDirection: "column", gap: "8px", justifyContent: "center", minHeight: "130px", boxSizing: "border-box" } }, d.length > 0 ? d.map((msg, i) => /* @__PURE__ */ PreviewDOM.createElement("div", { key: i, style: { alignSelf: "flex-start", maxWidth: "90%", padding: "10px 16px", borderRadius: "20px", fontSize: "15px", lineHeight: "1.4", backgroundColor: h, color: g, borderBottomLeftRadius: "4px", boxSizing: "border-box" } }, safeText(msg.text))) : /* @__PURE__ */ PreviewDOM.createElement("div", { style: { textAlign: "center", color: "#8E8E93", fontSize: "13px" } }, "대화 없음"))));
}

PreviewDOM.createRoot(document.getElementById("root")).render(PreviewDOM.createElement(Messenger,{rawContent:"[\uBCF4\uB0B4\uB294 \uBA54\uC2DC\uC9C0: \uBB3C\uC740 \uCC28\uAC00\uC6B4 \uAC70 \uC0AC. \uBBF8\uC9C0\uADFC\uD55C \uAC70 \uBCC4\uB85C\uB77C\uACE0 \uD588\uC796\uC544.]"}));})();
(function(){let pending=false;const element=document.getElementById("root");function size(){pending=false;parent.postMessage({type:"ig-component-height",height:Math.ceil(element.getBoundingClientRect().height)+8},"*");}function schedule(){if(!pending){pending=true;setTimeout(size,0);}}new ResizeObserver(schedule).observe(element);window.addEventListener("load",schedule);document.fonts.ready.then(schedule);schedule();})();
