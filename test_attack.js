import axios from "axios";


const URL = `http://localhost:3000`;


async function sendRequest(i) {
    try {
        const response = await axios.get(URL);
        console.log(`Request : ${i}: Success (Status : ${response.status})`);
    } catch (error) {
        if (error.response) {
            // server responded with status code like 429
            console.log(`Request ${i}: Blocked (Status: ${error.response.status}) - ${error.response.data.error}`);
        } else {
            // server down or network err
            console.log(`Request ${i}: Network Error`);
        }
    }
}


async function  startAttack() {
    console.log(`Attack started`);

    const requests = [];

    // create 10 promise request to do paralled attack
    for(let i = 0; i < 10; i++){
        requests.push(sendRequest(i));
    }

    // wait for req to finish
    await Promise.all(requests);

    console.log("Attack Finished");
}


startAttack();