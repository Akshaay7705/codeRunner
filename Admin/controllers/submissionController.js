import axios from "axios";


export const getFormattedCode = async (req, res) => {
    const { problemID, code, language } = req.body;

    try {
      const problem = await axios.post(process.env.db_api + '/getProblem', { problemID }); 
      const stub = problem.data.data.languageStubs?.[language];
      const signature = `${code.split(')')[0]})${(language == 'py' ? ':' : '')}`;
      const formattedCode = stub.replace(signature, code);

      return res.status(200).json({
        data: code,
        code: signature,
        output: formattedCode,
        statusCode : 200,
        success : true,
        problemID,
        language,
      });

    } catch (error) {
      return res.status(400).json({
        
      })
    }
    


}