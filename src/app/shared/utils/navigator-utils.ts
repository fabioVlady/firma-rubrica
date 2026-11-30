const userAgentData = navigator.userAgent;

export function isUserSOWindows(){
    if(userAgentData.indexOf('Win')!==-1){
        console.log("el sistema operativo es windows");
        return true;
    }else{
        return false;
    }
}