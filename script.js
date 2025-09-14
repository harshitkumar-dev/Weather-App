
// API key
const API_KEY="99da8df5fa3ed3174c96fe36fe5962e9";

// tab switching
const userTab=document.querySelector('[data-userWeather]');
const searchTab=document.querySelector('[data-searchWeather]');
const searchForm=document.querySelector('[data-searchForm]');
const grantAcessContainer=document.querySelector('.grantLocationContainer');
const userInfoContainer=document.querySelector('.userInfoContainer');
const loadingContainer=document.querySelector('.loadingContainer');

const notFound=document.querySelector('.errorContainer');
const errorBtn=document.querySelector('[data-errorButton]');
const errorText=document.querySelector('[data-errorText]');
const errorImage=document.querySelector('[data-errorImg]');

let currentTab=userTab;
currentTab.classList.add('currentTab');
getFromSessionStorage();


function switchTab(newTab){
    notFound.classList.remove('active');
    if(currentTab!=newTab){
        currentTab.classList.remove('currentTab');
        currentTab=newTab;
        currentTab.classList.add('currentTab');

        if(!searchForm.classList.contains('active')){
            searchForm.classList.add('active');
            userInfoContainer.classList.remove('active');
            grantAcessContainer.classList.remove('active');

        }
        else{
            searchForm.classList.remove('active');
            userInfoContainer.classList.remove('active');
            getFromSessionStorage();
        }
    }
}

userTab.addEventListener('click',()=>{
    switchTab(userTab);
});
searchTab.addEventListener('click',()=>{
    switchTab(searchTab);
})

function getFromSessionStorage(){
    const localCoordinates=sessionStorage.getItem('userCoordinates');
    if(!localCoordinates){
        grantAcessContainer.classList.add('active');
    }
    else{
        const coordinates=JSON.parse(localCoordinates);
        fetchWeatherInfo(coordinates);
    }
}

async function fetchWeatherInfo(coordinates)
{
    const{lat,lon}=coordinates;
    grantAcessContainer.classList.remove('active');
    loadingContainer.classList.add('active');

    try {
        const response= await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
        const data =await response.json();
        if(!data.sys){
             throw data;

        }
        loadingContainer.classList.remove('active');
        userInfoContainer.classList.add('active');
        renderWeatherInfo(data);


    } catch (error) {
        loadingContainer.classList.remove('active');
        notFound.classList.add('active');
        errorImage.style.display='none';
        errorText.innerText=`Error: ${error?.message}`;
        errorBtn.style.display='block';
        errorBtn.addEventListener('click',fetchWeatherInfo)
    }
    
}
function renderWeatherInfo(weatherInfo){
    const cityName=document.querySelector('[data-cityName]');
    const countryFlag=document.querySelector('[data-countryFlag]');
    const description =document.querySelector('[data-weatherDesc]');
    const weatherIcon=document.querySelector('[data-weatherIcon]');
     const temp = document.querySelector('[data-temp]');
    const windspeed = document.querySelector('[data-windspeed]');
    const humidity = document.querySelector('[data-humidity]');
    const clouds = document.querySelector('[data-clouds]');


    cityName.innerText=weatherInfo?.name;
    countryFlag.src=`https://flagcdn.com/144x108/${weatherInfo?.sys?.country.toLowerCase()}.png`;
    description.innerText=weatherInfo?.weather?.[0]?.description;
        weatherIcon.src = `http://openweathermap.org/img/w/${weatherInfo?.weather?.[0]?.icon}.png`;
         temp.innerText = `${weatherInfo?.main?.temp.toFixed(2)} °C`;
    windspeed.innerText = `${weatherInfo?.wind?.speed.toFixed(2)} m/s`;
    humidity.innerText = `${weatherInfo?.main?.humidity.toFixed(2)} %`;
    clouds.innerText = `${weatherInfo?.clouds?.all.toFixed(2)} %`;

}
const grantAccessButton = document.querySelector('[data-grantAccess]');

function getLocation(){
if(navigator.geolocation){
    navigator.geolocation.getCurrentPosition(showPosition);
}
  else {
        grantAccessButton.style.display = 'none';
    }
}
function showPosition(position){
    const userCoordinates={
        lat:position.coords.latitude,
        lon:position.coords.longitude
    };
    sessionStorage.setItem('userCoordinates',JSON.stringify(userCoordinates));
    fetchWeatherInfo(userCoordinates);
}
grantAccessButton.addEventListener('click',getLocation);


const searchInput=document.querySelector('[data-searchInput]');
searchForm.addEventListener('submit',(e)=>
    {
        e.preventDefault();
            console.log("Form submitted");


if (searchInput.value===""){
            console.log("Empty city name");
    console.log("Searching for city:", city);

    return;

}
 fetchSearchWeatherInfo(searchInput.value);
    searchInput.value = "";
});


async function fetchSearchWeatherInfo(city) {
    console.log("Inside fetchSearchWeatherInfo");

    loadingContainer.classList.add("active");
    userInfoContainer.classList.remove("active");
    grantAcessContainer.classList.remove("active");
    notFound.classList.remove("active");

    try {
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
        console.log("Fetching URL:", url);

        const response = await fetch(url);
        console.log("Response status:", response.status);

        const data = await response.json();
        console.log("Response data:", data);

        if (!data.sys) {
            throw data;
        }

        loadingContainer.classList.remove("active");
        userInfoContainer.classList.add("active");
        renderWeatherInfo(data);
    } catch (err) {
        console.error("Error caught:", err);
        loadingContainer.classList.remove("active");
        userInfoContainer.classList.remove("active");
        notFound.classList.add("active");
        errorText.innerText = err?.message || "City not found";
        errorImage.style.display = 'block';
        errorBtn.style.display = "none";
    }
}

 