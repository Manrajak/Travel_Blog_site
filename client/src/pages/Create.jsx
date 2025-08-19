// client/src/pages/Create.jsx

import React, { useContext, useState } from 'react'
import axios from "axios"
import { AuthContext } from '../authContext';
import "../styles/create.css"
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { faPlusCircle } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import "../styles/create.css"

const Create = () => {
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const [files, setFiles] = useState([]);
    const [info, setInfo] = useState({});

    // set the usestate to the data user passed 
    const handleChange = (e) => {
        setInfo((prev) => ({ ...prev, [e.target.id]: e.target.value }));
    }

    // post the usestate to database
    const handleClick = async (e) => {
        e.preventDefault();

        var newEntry

        const CLOUD_NAME = process.env.REACT_APP_CLOUDINARY_CLOUD_NAME;
        const UPLOAD_PRESET = process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET;
        if (!CLOUD_NAME || !UPLOAD_PRESET) {
            console.error('Missing Cloudinary env vars. Expected REACT_APP_CLOUDINARY_CLOUD_NAME and REACT_APP_CLOUDINARY_UPLOAD_PRESET.');
            alert('Cloudinary is not configured. Set REACT_APP_CLOUDINARY_CLOUD_NAME and REACT_APP_CLOUDINARY_UPLOAD_PRESET, then restart the dev server.');
            return;
        }

        if (files && files.length > 0) {
            const list = await Promise.all(Array.from(files).slice(0, 3).map(async (file) => {
                const data = new FormData();
                data.append("file", file);
                data.append("upload_preset", UPLOAD_PRESET);
                const uploadRes = await axios.post(
                    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
                    data
                );
                const { secure_url } = uploadRes.data;
                return secure_url;
            }))

            newEntry = {
                ...info, author: user._id, photos: list
            }
        }
        else {
            newEntry = {
                ...info, author: user._id
            }
        }

        try {
            const response = await axios.post(`${process.env.REACT_APP_API_BASE || 'http://localhost:5500/api'}/entries/`,
                newEntry, {
                withCredentials: false
            })

            navigate(`/view/${response?.data?._id}`);
        }
        catch (err) {
            console.log(err)
        }
    }

    return (
        <div className='create'>
            <Navbar />
            <div className="createContainer">

                <div className="picsContainer">

                    <div className="formInput">
                        <h2>Upload Images (Max 3)</h2>
                        <label htmlFor="file">
                            <FontAwesomeIcon
                                className="icon" icon={faPlusCircle} />
                        </label>
                        <input
                            type="file"
                            id="file"
                            multiple
                            onChange={(e) => setFiles(e.target.files)}
                            style={{ display: "none" }}
                        />
                    </div>
                    <div className="uploadedPictures">
                        <div className="upload_pic">
                            <img
                                src={
                                    files[0]
                                        ? URL.createObjectURL(files[0])
                                        : ""
                                }
                                alt=""
                                height="80px"
                            />
                        </div>
                        <div className="upload_pic">
                            <img
                                src={
                                    files[1]
                                        ? URL.createObjectURL(files[1])
                                        : ""
                                }
                                alt=""
                                height="80px"
                            />
                        </div>
                        <div className="upload_pic">
                            <img
                                src={
                                    files[2]
                                        ? URL.createObjectURL(files[2])
                                        : ""
                                }
                                alt=""
                                height="80px"
                            />
                        </div>
                    </div>

                </div>

                <div className="input">
                    <label htmlFor="title">Title</label>
                    <input
                        onChange={handleChange}
                        type="text"
                        id="title"
                        placeholder="Enter Title"
                    />
                </div>
                <div className="input">
                    <label htmlFor="title">
                        Location
                    </label>
                    <input
                        onChange={handleChange}
                        type="text"
                        id="location"
                        placeholder="Enter Location"
                    />
                </div>

                <div className="input">
                    <label htmlFor="date">
                        What is the Date
                    </label>
                    <input
                        onChange={handleChange}
                        type="date"
                        id="date"
                        placeholder="Choose Date"
                    />
                </div>

                <div className="input">
                    <label htmlFor="text">
                        Write your thoughts..
                    </label>
                    <textarea
                        name='text'
                        id='text'
                        cols="150"
                        rows='25'
                        onChange={handleChange}
                        autoFocus
                    ></textarea>
                </div>

                <button className='createBtn'
                    onClick={handleClick}>
                    Create Entry
                </button>
            </div>
        </div>
    )
}

export default Create