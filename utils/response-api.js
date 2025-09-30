module.exports = (metaData = {} , data = []) => {
    const {code = 500, message = "", res_code = "0001"} = metaData;
    let ret = {}; 
    if (code == 200) {
        ret = {
            response: data,
            metaData: {
                message: "Ok",
                code: code
            }
        }   
    } else {
        ret = {
            response: data,
            metaData: {
                message: message,
                code: code
            }
        }
    }

    return ret;
};
