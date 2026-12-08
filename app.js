const $ = id => document.getElementById(id);
const scenarios = {
  missing:{title:"Missing required field",instruction:"Submit the form with the full name left blank, then recover.",field:"nameField",invalid:()=>!$("fullName").value.trim(),message:"Your full name is missing. Add your first and last name so the request can be identified.",why:"The name field is required before this request can be submitted.",action:"Go to full name",fix:()=>$("fullName").focus(),seed:()=>{$("fullName").value="";$("email").value="alex.morgan@example.com";$("date").value=futureDate();$("fileType").value="pdf";$("fileSize").value="2";}},
  email:{title:"Invalid email address",instruction:"Correct the intentionally malformed email address.",field:"emailField",invalid:()=>!/^\S+@\S+\.\S+$/.test($("email").value.trim()),message:"This email address does not look complete. Use a name, @ symbol, and domain (for example, alex@example.com).",why:"A complete email address is needed so the user can receive a confirmation.",action:"Edit email address",fix:()=>$("email").focus(),seed:()=>{$("fullName").value="Alex Morgan";$("email").value="alex.example.com";$("date").value=futureDate();$("fileType").value="pdf";$("fileSize").value="2";}},
  date:{title:"Invalid / past date",instruction:"Choose a future date instead of the intentionally past date.",field:"dateField",invalid:()=>!$("date").value||$("date").value<today(),message:"The selected date is in the past. Choose today or a later date to continue.",why:"This task only accepts dates that have not already passed.",action:"Change requested date",fix:()=>$("date").focus(),seed:()=>{$("fullName").value="Alex Morgan";$("email").value="alex.morgan@example.com";$("date").value="2020-01-01";$("fileType").value="pdf";$("fileSize").value="2";}},
  filetype:{title:"Unsupported file type",instruction:"Replace the intentionally unsupported .exe attachment with an accepted format.",field:"fileTypeField",invalid:()=>!["pdf","docx","jpg"].includes($("fileType").value),message:"The selected attachment type is not supported. Choose a PDF, DOCX, or JPG file.",why:"This request accepts document and image formats only; executable and archive files are blocked.",action:"Choose accepted file type",fix:()=>$("fileType").focus(),seed:()=>{$("fullName").value="Alex Morgan";$("email").value="alex.morgan@example.com";$("date").value=futureDate();$("fileType").value="exe";$("fileSize").value="2";}},
  filesize:{title:"File exceeds size limit",instruction:"Reduce the selected attachment size to 10 MB or less.",field:"fileSizeField",invalid:()=>!$("fileSize").value||Number($("fileSize").value)>10,message:"This attachment is larger than the 10 MB limit. Choose a file that is 10 MB or smaller.",why:"Large attachments can exceed the service's upload limit.",action:"Choose a smaller size",fix:()=>$("fileSize").focus(),seed:()=>{$("fullName").value="Alex Morgan";$("email").value="alex.morgan@example.com";$("date").value=futureDate();$("fileType").value="pdf";$("fileSize").value="18";}}
};
let task=null, taskCompleted=false, activeCondition=null, activeScenario=null, participantAtStart=null, interval=null, attempts=0, failedAttempts=0, extraErrors=0, startedAt=null, firstErrorAt=null, logs=JSON.parse(localStorage.getItem("recoverLogs")||"[]");
function today(){return new Date().toISOString().slice(0,10)}
function futureDate(){const d=new Date();d.setDate(d.getDate()+7);return d.toISOString().slice(0,10)}
function elapsed(){return startedAt?Math.floor((Date.now()-startedAt)/1000):0}
function fmt(s){return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")}
function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2300)}
function condition(){return task && !taskCompleted ? activeCondition : $("condition").value}
function setSetupLocked(locked){$("participant").disabled=locked;$("condition").disabled=locked;$("scenario").disabled=locked;$("startTask").disabled=locked;$("startTask").textContent=locked?"Task in progress":"Start task →";}
function updateCondition(){const c=condition();$("conditionName").textContent=c==="context"?"Context-aware feedback":"Traditional error feedback";$("conditionDescription").textContent=c==="context"?"Specific explanation, reason, and a direct recovery action.":"A short, generic message that indicates an error occurred.";$("conditionName").style.color=c==="context"?"#167b72":"#b66a48";document.querySelector(".condition-key.context-key").parentElement.style.opacity=c==="context"?"1":".45";document.querySelector(".condition-key.traditional-key").parentElement.style.opacity=c==="traditional"?"1":".45"}
function clearFieldErrors(){document.querySelectorAll(".field").forEach(f=>f.classList.remove("invalid"))}
function clearFeedback(){$("feedback").className="feedback hidden";$("feedback").innerHTML=""}
function showFeedback(s){
 const box=$("feedback");box.className="feedback "+(condition()==="context"?"context":"traditional");
 if(condition()==="traditional"){box.innerHTML='<div class="feedback-title">Something went wrong</div><p>Invalid input. Please review your entries and try again.</p>';}
 else{box.innerHTML=`<div class="feedback-title">Let's fix this together</div><p><b>What happened:</b> ${s.message}</p><p><b>Why this matters:</b> ${s.why}</p><div class="action-row"><button type="button" class="mini-action" id="recoveryAction">${s.action} →</button></div>`;$("recoveryAction").addEventListener("click",s.fix);}
}
function startTask(){
 const id=$("participant").value.trim();
 if(!id){toast("Enter a participant code first.");$("participant").focus();return}
 if(task && !taskCompleted){
   if(!confirm("Start a new task? The unfinished task will not be saved."))return;
 }
 clearInterval(interval);
 task=$("scenario").value;
 activeScenario=task;
 activeCondition=$("condition").value;
 participantAtStart=id;
 taskCompleted=false;
 attempts=0;failedAttempts=0;extraErrors=0;startedAt=Date.now();firstErrorAt=null;
 scenarios[task].seed();clearFieldErrors();clearFeedback();
 $("taskTitle").textContent=scenarios[task].title;
 $("taskInstruction").textContent=scenarios[task].instruction;
 $("taskStatus").innerHTML='<span class="status-dot"></span> In progress';
 $("timer").textContent="00:00";
 setSetupLocked(true);
 updateCondition();
 interval=setInterval(()=>$("timer").textContent=fmt(elapsed()),500);
 toast("Task started. Complete the form when ready.");
 updateMetrics();
}
function validate(){
 const s=scenarios[task];clearFieldErrors();
 // Validate the scenario-specific error first, then the rest of the form.
 let failed=s.invalid()?s:null;
 if(!failed && !$("fullName").value.trim())failed={field:"nameField"};
 if(!failed && !/^\S+@\S+\.\S+$/.test($("email").value.trim()))failed={field:"emailField"};
 if(!failed && (!$("date").value||$("date").value<today()))failed={field:"dateField"};
 if(!failed && !["pdf","docx","jpg"].includes($("fileType").value))failed={field:"fileTypeField"};
 if(!failed && (!$("fileSize").value||Number($("fileSize").value)>10))failed={field:"fileSizeField"};
 return failed;
}
$("taskForm").addEventListener("submit",e=>{
 e.preventDefault();if(!task||!startedAt){toast("Select a task and press Start task first.");return}
 if(taskCompleted){toast("This task is already complete. Start another task.");return}
 attempts++;const failed=validate();
 if(failed){failedAttempts++;extraErrors=Math.max(0,failedAttempts-1);if(!firstErrorAt)firstErrorAt=Date.now();const field=failed.field||scenarios[task].field;$(field).classList.add("invalid");showFeedback(scenarios[task]);$("taskStatus").innerHTML='<span class="status-dot" style="background:#d28a69"></span> Error detected — recover';updateMetrics();return}
 const seconds=elapsed();taskCompleted=true;clearInterval(interval);$("timer").textContent=fmt(seconds);setSetupLocked(false);$("taskStatus").innerHTML='<span class="status-dot"></span> Completed';clearFeedback();clearFieldErrors();
 const askRating = prompt("Ease of understanding the error (1–5). Enter 1–5, or leave blank to skip:");
 const askRecovery = prompt("Ease of recovering from the error (1–5). Enter 1–5, or leave blank to skip:");
 const askSatisfaction = prompt("Overall satisfaction with the feedback (1–5). Enter 1–5, or leave blank to skip:");
 const rating = v => /^[1-5]$/.test((v||"").trim()) ? Number(v.trim()) : "";
 const row={participant:participantAtStart,condition:activeCondition==="context"?"Context-aware (B)":"Traditional (A)",scenario:scenarios[activeScenario].title,recoverySeconds:seconds,attempts,additionalErrors:extraErrors,easeUnderstanding:rating(askRating),easeRecovery:rating(askRecovery),satisfaction:rating(askSatisfaction),outcome:"Completed",timestamp:new Date().toISOString()};
 logs.push(row);saveLogs();renderLogs();toast("Task completed and observation saved.");
});
$("startTask").addEventListener("click",startTask);
$("condition").addEventListener("change",updateCondition);
$("scenario").addEventListener("change",()=>{if(task&&!taskCompleted)toast("Press Start task to load the selected scenario.")});
$("resetForm").addEventListener("click",()=>{if(task&&!taskCompleted){scenarios[task].seed();clearFeedback();clearFieldErrors();toast("Form reset to the scenario's starting state.")}else{$("taskForm").reset();clearFeedback();clearFieldErrors()}});
function saveLogs(){localStorage.setItem("recoverLogs",JSON.stringify(logs))}
function renderLogs(){
 $("logBody").innerHTML=logs.length?logs.slice().reverse().map(r=>`<tr><td>${escapeHtml(r.participant)}</td><td>${r.condition}</td><td>${r.scenario}</td><td>${fmt(r.recoverySeconds)}</td><td>${r.attempts}</td><td>${r.additionalErrors}</td><td>${r.satisfaction||"—"}</td><td class="outcome">${r.outcome}</td></tr>`).join(""):'<tr><td colspan="8" class="empty-row">No observations yet. Start a task and complete it to create a log entry.</td></tr>';updateMetrics();
}
function updateMetrics(){
 $("completedMetric").textContent=logs.filter(x=>x.outcome==="Completed").length;
 $("attemptMetric").textContent=logs.reduce((a,x)=>a+x.attempts,0)+(task&&!taskCompleted?attempts:0);
 $("errorsMetric").textContent=logs.reduce((a,x)=>a+x.additionalErrors,0)+(task&&!taskCompleted?extraErrors:0);
 const done=logs.filter(x=>x.outcome==="Completed");$("timeMetric").textContent=done.length?fmt(Math.round(done.reduce((a,x)=>a+x.recoverySeconds,0)/done.length)):"—";
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
$("exportCsv").addEventListener("click",()=>{
 if(!logs.length){toast("There are no completed observations to export.");return}
 const cols=["participant","condition","scenario","recoverySeconds","attempts","additionalErrors","easeUnderstanding","easeRecovery","satisfaction","outcome","timestamp"];
 const csv=[cols.join(","),...logs.map(r=>cols.map(k=>'"'+String(r[k]??"").replace(/"/g,'""')+'"').join(","))].join("\n");
 const blob=new Blob([csv],{type:"text/csv;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="hci_error_recovery_results.csv";a.click();URL.revokeObjectURL(url);toast("CSV exported.");
});
$("clearLogs").addEventListener("click",()=>{if(confirm("Permanently clear all observations saved in this browser?")){logs=[];saveLogs();renderLogs();toast("Local study data cleared.")}});
updateCondition();renderLogs();
