// 全局统一加载主题+背景滤镜函数，两页面共用存储
function loadTheme() {
    const body = document.body;
    const saveTheme = localStorage.getItem('sysTheme');
    const saveBg = localStorage.getItem('customBackground');
    const saveOpacity = localStorage.getItem('bgOpacity');
    const saveBlur = localStorage.getItem('bgBlur');
    const saveGray = localStorage.getItem('bgGrayscale');

    body.classList.remove("theme-blue", "theme-orange", "theme-green");
    if (saveTheme) body.classList.add(saveTheme);

    // 背景图片
    if (saveBg) {
        body.style.backgroundImage = `url(${saveBg})`;
        body.classList.add("bg-filter");
    } else {
        body.style.backgroundImage = "url('./bg-kitty.jpg')";
        body.classList.remove("bg-filter");
    }

    // 滤镜赋值
    document.documentElement.style.setProperty("--bgOpacity", saveOpacity || "1");
    document.documentElement.style.setProperty("--bgBlur", saveBlur || "0px");
    document.documentElement.style.setProperty("--bgGrayscale", saveGray || "0%");
}
// 浏览器后退/缓存页面强制刷新主题
window.addEventListener('pageshow', function(){
    loadTheme();
})
window.addEventListener('DOMContentLoaded', function () {
    loadTheme();
    let currentStuId = "";
    const pageUrl = window.location.href;
    // 登录注册页逻辑
    if (pageUrl.includes("login.html")) {
        const toRegister = document.getElementById("toRegister");
        const toLogin = document.getElementById("toLogin");
        const loginPanel = document.querySelector(".login-panel");
        const registerPanel = document.querySelector(".register-panel");
        if (toRegister) {
            toRegister.addEventListener("click", function () {
                loginPanel.style.display = "none";
                registerPanel.style.display = "block";
            });
        }
        if (toLogin) {
            toLogin.addEventListener("click", function () {
                registerPanel.style.display = "none";
                loginPanel.style.display = "block";
            });
        }
        // 注册
        const regBtn = document.getElementById("regBtn");
        if (regBtn) {
            regBtn.addEventListener("click", function () {
                const stuId = document.getElementById("regStuId").value.trim();
                const name = document.getElementById("regName").value.trim();
                const pwd = document.getElementById("regPwd").value.trim();
                if (!stuId || !name || !pwd) {
                    alert("学号、姓名、密码不能为空！");
                    return;
                }
                let allUser = JSON.parse(localStorage.getItem("allUser")) || {};
                if (allUser[stuId]) {
                    alert("该学号已注册！");
                    return;
                }
                allUser[stuId] = { name, pwd };
                localStorage.setItem("allUser", JSON.stringify(allUser));
                alert("注册成功，请登录");
                registerPanel.style.display = "none";
                loginPanel.style.display = "block";
                document.getElementById("loginStuId").value = stuId;
            });
        }
        // 登录
        const loginBtn = document.getElementById("loginBtn");
        if (loginBtn) {
            loginBtn.addEventListener("click", function () {
                const stuId = document.getElementById("loginStuId").value.trim();
                const name = document.getElementById("loginName").value.trim();
                const pwd = document.getElementById("loginPwd").value.trim();
                if (!stuId || !name || !pwd) {
                    alert("请填写完整信息！");
                    return;
                }
                let allUser = JSON.parse(localStorage.getItem("allUser")) || {};
                const user = allUser[stuId];
                if (!user || user.name !== name || user.pwd !== pwd) {
                    alert("学号、姓名或密码错误！");
                    return;
                }
                localStorage.setItem("isLogin", "1");
                localStorage.setItem("currentUser", JSON.stringify({ stuId, name }));
                window.location.href = "index.html";
            });
        }
        // 登录页主题切换
        const themeBtns = document.querySelectorAll('.theme-btn');
        const fileInput = document.getElementById('customBg');
        const opacitySlider = document.getElementById("opacitySlider");
        const blurSlider = document.getElementById("blurSlider");
        const graySlider = document.getElementById("graySlider");

        // 滤镜滑块初始化
        if(opacitySlider){
            opacitySlider.value = localStorage.getItem("bgOpacity") || 1;
            opacitySlider.oninput = function(){
                localStorage.setItem("bgOpacity", this.value);
                loadTheme();
            }
        }
        if(blurSlider){
            blurSlider.value = Number(localStorage.getItem("bgBlur")?.replace("px","")) || 0;
            blurSlider.oninput = function(){
                localStorage.setItem("bgBlur", this.value + "px");
                loadTheme();
            }
        }
        if(graySlider){
            graySlider.value = Number(localStorage.getItem("bgGrayscale")?.replace("%","")) || 0;
            graySlider.oninput = function(){
                localStorage.setItem("bgGrayscale", this.value + "%");
                loadTheme();
            }
        }

        themeBtns.forEach(btn=>{
            btn.onclick = function(){
                const t = this.dataset.theme;
                localStorage.setItem('sysTheme', t);
                localStorage.removeItem('customBackground');
                loadTheme();
            }
        });
        fileInput.onchange = function(e){
            const file = e.target.files[0];
            if(!file) return;
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = res=>{
                localStorage.setItem('customBackground', res.target.result);
                loadTheme();
            }
        }
    }
    // 课程主页逻辑
    if (pageUrl.includes("index.html")) {
        const isLogin = localStorage.getItem("isLogin");
        if (!isLogin || isLogin !== "1") {
            window.location.href = "login.html";
            return;
        }
        const currentUser = JSON.parse(localStorage.getItem("currentUser"));
        currentStuId = currentUser.stuId;
        document.getElementById("userInfo").innerText = `欢迎您：${currentUser.name}（学号：${currentStuId}）`;
        // 账号独立课程存储
        function getMyCourseData() {
            const allCourse = JSON.parse(localStorage.getItem("allUserCourse")) || {};
            return allCourse[currentStuId] || [];
        }
        function saveMyCourseData(data) {
            const allCourse = JSON.parse(localStorage.getItem("allUserCourse")) || {};
            allCourse[currentStuId] = data;
            localStorage.setItem("allUserCourse", JSON.stringify(allCourse));
        }
        // 退出登录 只清除登录信息，保留主题配置
        document.getElementById("logoutBtn").addEventListener("click", function () {
            if (confirm("确定退出？")) {
                localStorage.removeItem("isLogin");
                localStorage.removeItem("currentUser");
                window.location.href = "login.html";
            }
        });
        // DOM元素
        const courseName = document.getElementById("courseName");
        const courseType = document.getElementById("courseType");
        const teacher = document.getElementById("teacher");
        const courseTime = document.getElementById("courseTime");
        const courseWeek = document.getElementById("courseWeek");
        const addBtn = document.getElementById("addBtn");
        const searchType = document.getElementById("searchType");
        const searchInput = document.getElementById("searchInput");
        const searchWeek = document.getElementById("searchWeek");
        const searchBtn = document.getElementById("searchBtn");
        const resetBtn = document.getElementById("resetBtn");
        const courseTbody = document.getElementById("courseTbody");
        const editModal = document.getElementById("editModal");
        const editId = document.getElementById("editId");
        const editName = document.getElementById("editName");
        const editType = document.getElementById("editType");
        const editTeacher = document.getElementById("editTeacher");
        const editTime = document.getElementById("editTime");
        const editWeek = document.getElementById("editWeek");
        const saveEdit = document.getElementById("saveEdit");
        const cancelEdit = document.getElementById("cancelEdit");
        // 新增视图切换、导出按钮
        const listViewBtn = document.getElementById("listViewBtn");
        const tableViewBtn = document.getElementById("tableViewBtn");
        const courseListWrap = document.querySelector(".course-list-wrap");
        const timetableWrap = document.querySelector(".timetable-wrap");
        const exportExcelBtn = document.getElementById("exportExcelBtn");

        // 渲染课程列表（表格）
        function renderCourseList(list = null) {
            courseTbody.innerHTML = "";
            const dataList = list || getMyCourseData();
            if (dataList.length === 0) {
                courseTbody.innerHTML = `<tr><td colspan="7" class="empty-tip">暂无课程数据，请先添加课程</td></tr>`;
                return;
            }
            dataList.forEach((item, index) => {
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${item.name}</td>
                    <td>${item.type}</td>
                    <td>${item.teacher}</td>
                    <td>${item.time}</td>
                    <td>${item.week}</td>
                    <td>
                        <button class="btn edit-btn" data-id="${item.id}">修改</button>
                        <button class="btn del-btn" data-id="${item.id}">删除</button>
                    </td>
                `;
                courseTbody.appendChild(tr);
            });
            bindOperateEvent();
        }
        // 渲染周课表视图
        function renderTimetable(list=null){
            timetableWrap.innerHTML = "";
            const data = list || getMyCourseData();
            const weekArr = ["周一","周二","周三","周四","周五","周六","周日"];
            let weekObj = {};
            weekArr.forEach(d=>weekObj[d] = []);
            // 按星期归类
            data.forEach(item=>{
                let day = "";
                if(item.time.includes("周一")) day="周一";
                else if(item.time.includes("周二")) day="周二";
                else if(item.time.includes("周三")) day="周三";
                else if(item.time.includes("周四")) day="周四";
                else if(item.time.includes("周五")) day="周五";
                else if(item.time.includes("周六")) day="周六";
                else if(item.time.includes("周日")) day="周日";
                if(day) weekObj[day].push(item);
            })
            // 构建DOM
            const rowDiv = document.createElement("div");
            rowDiv.className = "timetable-row";
            weekArr.forEach(w=>{
                const dayBox = document.createElement("div");
                dayBox.className = "timetable-weekday";
                dayBox.innerHTML = `<h4>${w}</h4>`;
                weekObj[w].forEach(c=>{
                    dayBox.innerHTML += `
                    <div class="timetable-course-item">
                        <div>${c.name}</div>
                        <div>${c.teacher} ${c.time}</div>
                        <div>周次:${c.week}</div>
                    </div>`
                })
                rowDiv.appendChild(dayBox);
            })
            timetableWrap.appendChild(rowDiv);
        }
        function bindOperateEvent() {
            document.querySelectorAll(".del-btn").forEach(btn => {
                btn.addEventListener("click", function () {
                    const delId = Number(this.dataset.id);
                    if (!confirm("确定删除？")) return;
                    let list = getMyCourseData();
                    list = list.filter(item => item.id !== delId);
                    saveMyCourseData(list);
                    renderCourseList();
                    renderTimetable();
                });
            });
            document.querySelectorAll(".edit-btn").forEach(btn => {
                btn.addEventListener("click", function () {
                    const editIdVal = Number(this.dataset.id);
                    const list = getMyCourseData();
                    const target = list.find(item => item.id === editIdVal);
                    if (!target) return;
                    editId.value = target.id;
                    editName.value = target.name;
                    editType.value = target.type;
                    editTeacher.value = target.teacher;
                    editTime.value = target.time;
                    editWeek.value = target.week;
                    editModal.style.display = "flex";
                });
            });
        }
        // 视图切换
        listViewBtn.onclick = function(){
            courseListWrap.classList.remove("hide");
            timetableWrap.classList.remove("show");
        }
        tableViewBtn.onclick = function(){
            courseListWrap.classList.add("hide");
            timetableWrap.classList.add("show");
            renderTimetable();
        }
        // Excel导出功能 SheetJS
        exportExcelBtn.onclick = function(){
            const data = getMyCourseData();
            if(data.length === 0){
                alert("暂无课程，无法导出");
                return;
            }
            // 构造表格数据
            const exportData = [
                ["序号","课程名称","课程类型","教师","上课时间","教学周次"]
            ];
            data.forEach((item,i)=>{
                exportData.push([i+1, item.name, item.type, item.teacher, item.time, item.week]);
            })
            // 生成工作表
            const ws = XLSX.utils.aoa_to_sheet(exportData);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "课程表");
            XLSX.writeFile(wb, `${currentUser.name}_课程表.xlsx`);
        }
        // 添加课程
        addBtn.addEventListener("click", function () {
            const name = courseName.value.trim();
            const type = courseType.value;
            const tea = teacher.value.trim();
            const time = courseTime.value.trim();
            const week = courseWeek.value.trim();
            if (!name || !tea || !time || !week) {
                alert("请填写完整课程信息（含周数）！");
                return;
            }
            const course = { id: Date.now(), name, type, teacher: tea, time, week };
            const list = getMyCourseData();
            list.push(course);
            saveMyCourseData(list);
            courseName.value = "";
            teacher.value = "";
            courseTime.value = "";
            courseWeek.value = "";
            renderCourseList();
            renderTimetable();
            alert("添加成功");
        });
        // 取消编辑弹窗
        cancelEdit.addEventListener("click", function () {
            editModal.style.display = "none";
        });
        // 保存修改课程
        saveEdit.addEventListener("click", function () {
            const id = Number(editId.value);
            const name = editName.value.trim();
            const type = editType.value;
            const tea = editTeacher.value.trim();
            const time = editTime.value.trim();
            const week = editWeek.value.trim();
            if (!name || !tea || !time || !week) {
                alert("信息不能为空！");
                return;
            }
            const list = getMyCourseData();
            list.forEach(item => {
                if (item.id === id) {
                    item.name = name;
                    item.type = type;
                    item.teacher = tea;
                    item.time = time;
                    item.week = week;
                }
            });
            saveMyCourseData(list);
            editModal.style.display = "none";
            renderCourseList();
            renderTimetable();
            alert("修改成功");
        });
        // 搜索过滤
        searchBtn.addEventListener("click", function () {
            const typeVal = searchType.value;
            const key = searchInput.value.trim().toLowerCase();
            const weekKey = searchWeek.value.trim().toLowerCase();
            const list = getMyCourseData();
            const filterList = list.filter(item => {
                const typeMatch = typeVal === "all" ? true : item.type === typeVal;
                const keyMatch = item.name.toLowerCase().includes(key) || item.teacher.toLowerCase().includes(key);
                const weekMatch = weekKey === "" ? true : item.week.toLowerCase().includes(weekKey);
                return typeMatch && keyMatch && weekMatch;
            });
            renderCourseList(filterList);
            renderTimetable(filterList);
        });
        // 重置搜索
        resetBtn.addEventListener("click", function () {
            searchType.value = "all";
            searchInput.value = "";
            searchWeek.value = "";
            renderCourseList();
            renderTimetable();
        });
        // 主页主题切换+滤镜滑块
        const themeBtns = document.querySelectorAll('.theme-btn');
        const fileInput = document.getElementById('customBg');
        const opacitySlider = document.getElementById("opacitySlider");
        const blurSlider = document.getElementById("blurSlider");
        const graySlider = document.getElementById("graySlider");
        // 滤镜初始化
        if(opacitySlider){
            opacitySlider.value = localStorage.getItem("bgOpacity") || 1;
            opacitySlider.oninput = function(){
                localStorage.setItem("bgOpacity", this.value);
                loadTheme();
            }
        }
        if(blurSlider){
            blurSlider.value = Number(localStorage.getItem("bgBlur")?.replace("px","")) || 0;
            blurSlider.oninput = function(){
                localStorage.setItem("bgBlur", this.value + "px");
                loadTheme();
            }
        }
        if(graySlider){
            graySlider.value = Number(localStorage.getItem("bgGrayscale")?.replace("%","")) || 0;
            graySlider.oninput = function(){
                localStorage.setItem("bgGrayscale", this.value + "%");
                loadTheme();
            }
        }
        themeBtns.forEach(btn=>{
            btn.onclick = function(){
                const t = this.dataset.theme;
                localStorage.setItem('sysTheme', t);
                localStorage.removeItem('customBackground');
                loadTheme();
            }
        });
        fileInput.onchange = function(e){
            const file = e.target.files[0];
            if(!file) return;
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = res=>{
                localStorage.setItem('customBackground', res.target.result);
                loadTheme();
            }
        }
        renderCourseList();
        renderTimetable();
    }
});